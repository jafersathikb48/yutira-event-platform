// Exercises the route handlers end to end against an in-memory MongoDB.
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';

// A tiny cookie jar standing in for next/headers in route handlers.
const jar = new Map();
vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (name) => (jar.has(name) ? { name, value: jar.get(name) } : undefined),
    set: (name, value, options = {}) => {
      if (options.maxAge === 0 || value === '') jar.delete(name);
      else jar.set(name, value);
    }
  })
}));

// Capture outgoing emails instead of sending them.
const sent = [];
vi.mock('@/lib/mailer', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, sendMail: async (message) => void sent.push(message) };
});

const { resetRateLimits } = await import('@/lib/rateLimit');
const { default: User } = await import('@/models/User');
const { default: PaperSubmission } = await import('@/models/PaperSubmission');
const register = await import('@/app/api/auth/register/route');
const verify = await import('@/app/api/auth/verify/route');
const login = await import('@/app/api/auth/login/route');
const logout = await import('@/app/api/auth/logout/route');
const forgot = await import('@/app/api/auth/forgot-password/route');
const reset = await import('@/app/api/auth/reset-password/route');
const me = await import('@/app/api/me/route');
const papersSubmit = await import('@/app/api/papers/submit/route');
const papersMine = await import('@/app/api/papers/mine/route');
const overview = await import('@/app/api/admin/overview/route');
const search = await import('@/app/api/admin/search/route');
const payment = await import('@/app/api/admin/payment/route');
const attendance = await import('@/app/api/admin/attendance/route');
const paperDecision = await import('@/app/api/admin/paper-decision/route');
const exportCsv = await import('@/app/api/admin/export/route');
const exportExcel = await import('@/app/api/admin/export-excel/route');

const BASE = 'http://localhost:3000';

function post(path, body, headers = {}) {
  return new Request(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body)
  });
}

const get = (path) => new Request(`${BASE}${path}`);

function linkFrom(message) {
  return /href="([^"]+)"/.exec(message.contentHtml)[1];
}

const participant = {
  name: 'Test Participant',
  email: 'participant@example.test',
  phone: '+91 90000 00000',
  college: 'Example College of Engineering',
  department: 'CIVIL ENGINEERING',
  year: '3',
  password: 'participant-pass',
  general: true,
  workshop: false
};

async function registerAndVerify(overrides = {}) {
  const data = { ...participant, ...overrides };
  const res = await register.POST(post('/api/auth/register', data));
  expect(res.status).toBe(200);
  const verifyUrl = linkFrom(sent.at(-1));
  const verified = await verify.GET(new Request(verifyUrl));
  expect(verified.headers.get('location')).toBe(`${BASE}/login?verified=1`);
  return User.findOne({ email: data.email.toLowerCase() }).lean();
}

async function loginAs(email, password) {
  jar.clear();
  return login.POST(post('/api/auth/login', { email, password }));
}

let mongod;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongod.getUri();
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod?.stop();
});

beforeEach(async () => {
  jar.clear();
  sent.length = 0;
  resetRateLimits();
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.db.dropDatabase();
    await Promise.all([User.syncIndexes(), PaperSubmission.syncIndexes()]);
  }
});

describe('participant flow', () => {
  it('registers, verifies, logs in and submits an abstract', async () => {
    const user = await registerAndVerify();
    expect(user.emailVerified).toBe(true);
    expect(user.yutiraId).toBe('YUTIRA0001');
    expect(sent.at(-1).contentHtml).toContain('YUTIRA0001');

    const res = await loginAs(participant.email, participant.password);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, role: 'user' });

    const profile = await (await me.GET()).json();
    expect(profile).toMatchObject({ role: 'user', yutiraId: 'YUTIRA0001', email: participant.email });
    expect(profile.passwordHash).toBeUndefined();

    const submitted = await papersSubmit.POST(
      post('/api/papers/submit', {
        title: 'Low-carbon concrete',
        degree: 'B.E Civil Engineering',
        yearOfStudy: '3',
        otherAuthors: 'NA',
        pdfUrl: 'https://drive.google.com/file/d/example/view'
      })
    );
    expect(submitted.status).toBe(200);
    expect((await (await papersMine.GET()).json()).status).toBe('submitted');

    await logout.POST();
    expect((await me.GET()).status).toBe(401);
  });

  it('rejects invalid registrations and duplicate emails', async () => {
    const bad = await register.POST(post('/api/auth/register', { ...participant, department: 'Astrology' }));
    expect(bad.status).toBe(400);
    const nothingSelected = await register.POST(
      post('/api/auth/register', { ...participant, general: false, workshop: false })
    );
    expect(nothingSelected.status).toBe(400);
    expect((await register.POST(post('/api/auth/register', 'not json'))).status).toBe(400);

    await register.POST(post('/api/auth/register', participant));
    const dup = await register.POST(post('/api/auth/register', { ...participant, email: 'PARTICIPANT@example.test' }));
    expect(dup.status).toBe(409);
  });

  it('blocks login until the email is verified', async () => {
    await register.POST(post('/api/auth/register', participant));
    const res = await loginAs(participant.email, participant.password);
    expect(res.status).toBe(403);
  });

  it('assigns a single YUTIRA ID when the verification link is opened twice at once', async () => {
    await register.POST(post('/api/auth/register', participant));
    const verifyUrl = linkFrom(sent.at(-1));
    sent.length = 0;

    const results = await Promise.all([verify.GET(new Request(verifyUrl)), verify.GET(new Request(verifyUrl))]);
    const locations = results.map((r) => r.headers.get('location')).sort();
    expect(locations).toEqual([`${BASE}/login?verified=0`, `${BASE}/login?verified=1`]);

    const user = await User.findOne({ email: participant.email }).lean();
    expect(user.yutiraId).toBe('YUTIRA0001');
    expect(sent).toHaveLength(1);
    expect(sent[0].contentHtml).toContain('YUTIRA0001');
  });

  it('resets a password with the emailed link, once', async () => {
    await registerAndVerify();
    sent.length = 0;
    expect((await forgot.POST(post('/api/auth/forgot-password', { email: participant.email }))).status).toBe(200);
    const token = linkFrom(sent[0]).split('/reset-password/')[1];

    const ok = await reset.POST(post('/api/auth/reset-password', { token, password: 'a-new-password' }));
    expect(ok.status).toBe(200);
    const reused = await reset.POST(post('/api/auth/reset-password', { token, password: 'another-password' }));
    expect(reused.status).toBe(400);

    expect((await loginAs(participant.email, 'a-new-password')).status).toBe(200);
  });

  it('does not reveal whether an email is registered', async () => {
    const res = await forgot.POST(post('/api/auth/forgot-password', { email: 'nobody@example.test' }));
    expect(res.status).toBe(200);
    expect(sent).toHaveLength(0);
    expect((await forgot.POST(post('/api/auth/forgot-password', { email: { $ne: '' } }))).status).toBe(400);
  });

  it('rate limits repeated login attempts from one address', async () => {
    const headers = { 'x-forwarded-for': '198.51.100.7' };
    let last;
    for (let i = 0; i < 31; i += 1) {
      last = await login.POST(post('/api/auth/login', { email: 'x@example.test', password: 'wrong-pass' }, headers));
    }
    expect(last.status).toBe(429);
    expect(last.headers.get('retry-after')).toBeTruthy();
  });
});

describe('admin access', () => {
  it('rejects anonymous and participant sessions on admin routes', async () => {
    expect((await overview.GET()).status).toBe(401);
    expect((await exportCsv.GET()).status).toBe(401);

    await registerAndVerify();
    await loginAs(participant.email, participant.password);
    expect((await overview.GET()).status).toBe(403);
    expect((await search.GET(get('/api/admin/search?filter=all_users'))).status).toBe(403);
    expect((await exportExcel.GET()).status).toBe(403);
  });

  it('rejects a wrong admin password', async () => {
    const res = await loginAs(process.env.ADMIN_EMAIL, 'wrong-password');
    expect(res.status).toBe(401);
  });

  it('answers participant-only routes with 403 for the admin session', async () => {
    await loginAs(process.env.ADMIN_EMAIL, process.env.ADMIN_PASSWORD);
    expect((await papersMine.GET()).status).toBe(403);
    const res = await papersSubmit.POST(
      post('/api/papers/submit', {
        title: 'T',
        degree: 'D',
        yearOfStudy: '1',
        otherAuthors: 'NA',
        pdfUrl: 'https://example.test/a.pdf'
      })
    );
    expect(res.status).toBe(403);
  });

  it('manages payments, attendance, abstracts and exports', async () => {
    const user = await registerAndVerify({ name: '=HYPERLINK("http://evil.test")' });
    await loginAs(participant.email, participant.password);
    await papersSubmit.POST(
      post('/api/papers/submit', {
        title: 'Bridge monitoring',
        degree: 'B.E Civil Engineering',
        yearOfStudy: '3',
        otherAuthors: 'NA',
        pdfUrl: 'https://example.test/abstract.pdf'
      })
    );

    const adminLogin = await loginAs(process.env.ADMIN_EMAIL, process.env.ADMIN_PASSWORD);
    expect(await adminLogin.json()).toEqual({ ok: true, role: 'admin' });

    const found = await (await search.GET(get('/api/admin/search?q=YUTIRA0001'))).json();
    expect(found.total).toBe(1);
    expect(found.results[0].passwordHash).toBeUndefined();
    expect(found.results[0].verificationTokenHash).toBeUndefined();

    // Only participants who chose the workshop count as workshop-pending.
    const workshopPending = await (await search.GET(get('/api/admin/search?filter=workshop_pending'))).json();
    expect(workshopPending.total).toBe(0);
    const generalPending = await (await search.GET(get('/api/admin/search?filter=general_pending'))).json();
    expect(generalPending.total).toBe(1);

    const userId = String(user._id);
    expect((await payment.POST(post('/api/admin/payment', { userId, kind: 'general', paid: true }))).status).toBe(200);
    expect((await payment.POST(post('/api/admin/payment', { userId, kind: 'lunch', paid: true }))).status).toBe(400);
    expect((await attendance.POST(post('/api/admin/attendance', { userId, day: 'day1', value: true }))).status).toBe(200);
    expect(
      (await attendance.POST(post('/api/admin/attendance', { userId: '507f1f77bcf86cd799439011', day: 'day1', value: true })))
        .status
    ).toBe(404);
    expect(
      (await paperDecision.POST(post('/api/admin/paper-decision', { yutiraId: 'YUTIRA0001', status: 'accepted', remarks: 'Good' })))
        .status
    ).toBe(200);

    const afterPayment = await (await search.GET(get('/api/admin/search?filter=general_pending'))).json();
    expect(afterPayment.total).toBe(0);

    expect(await (await overview.GET()).json()).toEqual({ totalUsers: 1, generalPaid: 1, workshopPaid: 0, totalPapers: 1 });

    const csv = await (await exportCsv.GET()).text();
    expect(csv).toContain('\'=HYPERLINK(""http://evil.test"")');
    expect(csv).toContain('accepted');
    expect(csv.split('\n')[1]).toMatch(/,yes,paid,no,pending,yes,no,/);

    const xlsx = await exportExcel.GET();
    expect(xlsx.status).toBe(200);
    const XLSX = await import('xlsx');
    const sheet = XLSX.read(Buffer.from(await xlsx.arrayBuffer())).Sheets.Registrations;
    const [row] = XLSX.utils.sheet_to_json(sheet);
    expect(row.name).toBe('\'=HYPERLINK("http://evil.test")');
    expect(row.generalPayment).toBe('paid');

    // A participant cannot resubmit once a decision has been made.
    await loginAs(participant.email, participant.password);
    const resubmit = await papersSubmit.POST(
      post('/api/papers/submit', {
        title: 'Changed',
        degree: 'B.E',
        yearOfStudy: '3',
        otherAuthors: 'NA',
        pdfUrl: 'https://example.test/b.pdf'
      })
    );
    expect(resubmit.status).toBe(403);
  });
});
