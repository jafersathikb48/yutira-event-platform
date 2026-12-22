import { describe, expect, it } from 'vitest';

import { sanitizeCell, sanitizeRecord } from '@/lib/exportSanitize';
import { buildRegistrationRows } from '@/lib/registrationExport';
import { hit, clientIp } from '@/lib/rateLimit';
import { apiHandler, httpError } from '@/lib/apiHandler';
import { escapeHtml } from '@/lib/mailer';
import { safeEqual, signJwt, verifyJwt } from '@/lib/auth';
import {
  isHttpsUrl,
  isValidEmail,
  isValidObjectId,
  isValidPassword,
  isValidPhone
} from '@/lib/validation';

describe('validation', () => {
  it('accepts valid input and rejects invalid input', () => {
    expect(isValidEmail('student@college.edu')).toBe(true);
    expect(isValidEmail('not-an-email')).toBe(false);
    expect(isValidEmail({ $ne: '' })).toBe(false);
    expect(isValidPhone('+91 98765 43210')).toBe(true);
    expect(isValidPhone('call me')).toBe(false);
    expect(isValidPassword('12345678')).toBe(true);
    expect(isValidPassword('short')).toBe(false);
    expect(isValidPassword('x'.repeat(73))).toBe(false);
    expect(isValidObjectId('507f1f77bcf86cd799439011')).toBe(true);
    expect(isValidObjectId('admin@example.test')).toBe(false);
  });

  it('only accepts https links for abstracts', () => {
    expect(isHttpsUrl('https://drive.google.com/file/d/abc/view')).toBe(true);
    expect(isHttpsUrl('http://example.com/a.pdf')).toBe(false);
    expect(isHttpsUrl('javascript:alert(1)')).toBe(false);
  });
});

describe('spreadsheet export', () => {
  it('neutralises formula-like cells', () => {
    expect(sanitizeCell('=HYPERLINK("http://evil")')).toBe('\'=HYPERLINK("http://evil")');
    expect(sanitizeCell('+91 98765')).toBe("'+91 98765");
    expect(sanitizeCell('Plain name')).toBe('Plain name');
    expect(sanitizeCell(true)).toBe(true);
    expect(sanitizeRecord({ a: '@SUM(A1)', b: 3 })).toEqual({ a: "'@SUM(A1)", b: 3 });
  });

  it('joins papers by YUTIRA ID and sanitises every column', () => {
    const users = [
      { yutiraId: 'YUTIRA0001', name: '=cmd', email: 'a@x.in', general: { selected: true, paymentStatus: 'paid' } },
      { name: 'Unverified', email: 'b@x.in' }
    ];
    const papers = [{ yutiraId: 'YUTIRA0001', title: '-1+1', status: 'submitted', pdfUrl: 'https://x/a.pdf' }];
    const [first, second] = buildRegistrationRows(users, papers);
    expect(first.name).toBe("'=cmd");
    expect(first.paperTitle).toBe("'-1+1");
    expect(first.generalPayment).toBe('paid');
    expect(second.yutiraId).toBe('');
    expect(second.paperTitle).toBe('');
  });
});

describe('rate limiter', () => {
  it('blocks after the limit and resets after the window', () => {
    const opts = { limit: 2, windowMs: 1000 };
    expect(hit('unit:a', opts, 0).allowed).toBe(true);
    expect(hit('unit:a', opts, 10).allowed).toBe(true);
    const blocked = hit('unit:a', opts, 20);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBe(1);
    expect(hit('unit:a', opts, 1000).allowed).toBe(true);
  });

  it('uses the first forwarded address as the client IP', () => {
    const req = new Request('http://localhost/', { headers: { 'x-forwarded-for': '203.0.113.5, 10.0.0.1' } });
    expect(clientIp(req)).toBe('203.0.113.5');
    expect(clientIp(new Request('http://localhost/'))).toBe('unknown');
  });
});

describe('apiHandler', () => {
  it('keeps 4xx messages and hides 5xx details', async () => {
    const notFound = await apiHandler(async () => {
      throw httpError(404, 'Missing');
    })();
    expect(notFound.status).toBe(404);
    expect(await notFound.json()).toEqual({ error: 'Missing' });

    const original = console.error;
    console.error = () => {};
    const crash = await apiHandler(async () => {
      throw new Error('database password in stack');
    })();
    console.error = original;
    expect(crash.status).toBe(500);
    expect(await crash.json()).toEqual({ error: 'Internal server error' });
  });
});

describe('auth helpers', () => {
  it('signs and verifies tokens and compares secrets', () => {
    const token = signJwt({ sub: 'x', role: 'user' });
    expect(verifyJwt(token).sub).toBe('x');
    expect(safeEqual('abc', 'abc')).toBe(true);
    expect(safeEqual('abc', 'abd')).toBe(false);
  });

  it('escapes HTML for email templates', () => {
    expect(escapeHtml('<img src=x onerror="a">')).toBe('&lt;img src=x onerror=&quot;a&quot;&gt;');
  });
});
