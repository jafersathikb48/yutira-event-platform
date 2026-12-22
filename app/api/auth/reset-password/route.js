import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';

import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { sha256 } from '@/lib/auth';
import { isValidPassword, MIN_PASSWORD_LENGTH, MAX_PASSWORD_LENGTH } from '@/lib/validation';
import { apiHandler, readJson } from '@/lib/apiHandler';
import { enforceRateLimit, RATE_LIMITS } from '@/lib/rateLimit';

export const POST = apiHandler(async (req) => {
  enforceRateLimit(req, 'resetPassword', RATE_LIMITS.resetPassword);
  const { token, password } = await readJson(req);
  if (!token || !password) return NextResponse.json({ error: 'Missing token or password' }, { status: 400 });
  if (typeof token !== 'string') return NextResponse.json({ error: 'Invalid token' }, { status: 400 });
  if (!isValidPassword(password)) {
    return NextResponse.json(
      { error: `Password must be ${MIN_PASSWORD_LENGTH}-${MAX_PASSWORD_LENGTH} characters long` },
      { status: 400 }
    );
  }

  await dbConnect();

  const user = await User.findOne({
    resetTokenHash: sha256(token),
    resetTokenExpiresAt: { $gt: new Date() }
  });

  if (!user) return NextResponse.json({ error: 'Invalid or expired token' }, { status: 400 });

  user.passwordHash = await bcrypt.hash(password, 10);
  user.resetTokenHash = undefined;
  user.resetTokenExpiresAt = undefined;
  await user.save();

  return NextResponse.json({ ok: true });
});
