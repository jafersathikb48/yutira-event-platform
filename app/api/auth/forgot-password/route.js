import { NextResponse } from 'next/server';

import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { makeToken, sha256 } from '@/lib/auth';
import { getAppUrl } from '@/lib/appUrl';
import { escapeHtml, sendMail, h2, p, button, small } from '@/lib/mailer';
import { apiHandler, readJson } from '@/lib/apiHandler';
import { isValidEmail } from '@/lib/validation';
import { enforceRateLimit, RATE_LIMITS } from '@/lib/rateLimit';

export const POST = apiHandler(async (req) => {
  enforceRateLimit(req, 'forgotPassword', RATE_LIMITS.forgotPassword);
  const { email } = await readJson(req);
  if (!isValidEmail(email)) return NextResponse.json({ error: 'Please enter a valid email address' }, { status: 400 });

  const emailLower = email.toLowerCase().trim();

  await dbConnect();
  const user = await User.findOne({ email: emailLower });

  // Always return OK to prevent user enumeration.
  if (!user) return NextResponse.json({ ok: true });

  const token = makeToken();
  user.resetTokenHash = sha256(token);
  user.resetTokenExpiresAt = new Date(Date.now() + 1000 * 60 * 30); // 30 minutes
  await user.save();

  const resetUrl = `${getAppUrl()}/reset-password/${token}`;

  const contentHtml =
    h2('Reset your password') +
    p(`Hi <b>${escapeHtml(user.name)}</b>,`) +
    p('Click the button below to reset your password. This link expires in 30 minutes.') +
    button(resetUrl, 'Reset password') +
    small('If you did not request this, you can ignore this email.');

  try {
    await sendMail({
      to: user.email,
      subject: 'Yutira 2026 — Password reset',
      title: 'Reset password',
      preheader: 'Reset your Yutira 2026 account password',
      contentHtml
    });
  } catch (e) {
    console.error(e);
  }

  return NextResponse.json({ ok: true });
});
