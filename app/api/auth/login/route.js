import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';

import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { signJwt, getAuthCookieOptions, safeEqual } from '@/lib/auth';
import { apiHandler, readJson } from '@/lib/apiHandler';
import { enforceRateLimit, RATE_LIMITS } from '@/lib/rateLimit';
import { AUTH_COOKIE } from '@/lib/requireAuth';

function jsonError(message, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export const POST = apiHandler(async (req) => {
  enforceRateLimit(req, 'login', RATE_LIMITS.login);
  const { email, password } = await readJson(req);
  if (!email || !password) return jsonError('Email and password are required');
  if (typeof email !== 'string' || typeof password !== 'string') {
    return jsonError('Email and password must be text');
  }

  const emailLower = email.toLowerCase().trim();

  // Single admin login from env. If either variable is missing, admin login is
  // simply unavailable (fail closed) while participant login keeps working.
  const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase().trim();
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (adminEmail && adminPassword && emailLower === adminEmail) {
    if (!safeEqual(password, adminPassword)) return jsonError('Invalid credentials', 401);

    const token = signJwt({ sub: adminEmail, role: 'admin' }, '12h');
    (await cookies()).set(AUTH_COOKIE, token, getAuthCookieOptions());
    return NextResponse.json({ ok: true, role: 'admin' });
  }

  await dbConnect();

  const user = await User.findOne({ email: emailLower });
  if (!user) return jsonError('Invalid credentials', 401);
  if (!user.emailVerified) return jsonError('Please verify your email before logging in.', 403);

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return jsonError('Invalid credentials', 401);

  const token = signJwt({ sub: user._id.toString(), role: 'user' }, '7d');
  (await cookies()).set(AUTH_COOKIE, token, getAuthCookieOptions());

  return NextResponse.json({ ok: true, role: 'user' });
});
