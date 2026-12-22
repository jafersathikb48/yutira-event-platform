import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';

import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { makeToken, sha256 } from '@/lib/auth';
import { escapeHtml, sendMail, button, h2, p, small } from '@/lib/mailer';
import { getAppUrl } from '@/lib/appUrl';
import { psgEmailSuffix, REGISTRATION_CLOSE_ISO } from '@/lib/data';
import departments from '@/lib/departments';
import years from '@/lib/years';
import { apiHandler, httpError, readJson } from '@/lib/apiHandler';
import { enforceRateLimit, RATE_LIMITS } from '@/lib/rateLimit';
import {
  isNonEmptyString,
  isValidEmail,
  isValidPhone,
  isValidPassword,
  MIN_PASSWORD_LENGTH,
  MAX_PASSWORD_LENGTH
} from '@/lib/validation';

export const POST = apiHandler(async (req) => {
  enforceRateLimit(req, 'register', RATE_LIMITS.register);
  if (Date.now() > new Date(REGISTRATION_CLOSE_ISO).getTime()) {
    throw httpError(403, 'Registrations are closed.');
  }

  const body = await readJson(req);
  const { name, email, phone, college, department, year, password } = body;
  const general = body.general === true;
  const workshop = body.workshop === true;

  if (!name || !email || !phone || !college || !department || !year || !password) {
    throw httpError(400, 'Missing required fields');
  }

  if (!general && !workshop) {
    throw httpError(400, 'Select at least one: General registration and/or Workshop');
  }

  if (!isNonEmptyString(name, 100)) throw httpError(400, 'Please enter a valid name');
  if (!isValidEmail(email)) throw httpError(400, 'Please enter a valid email address');
  if (!isValidPhone(phone)) throw httpError(400, 'Please enter a valid phone number');
  if (!isNonEmptyString(college, 300)) throw httpError(400, 'Please enter a valid college name');
  if (!departments.includes(department)) throw httpError(400, 'Invalid department');
  if (!years.includes(year)) throw httpError(400, 'Invalid year');
  if (!isValidPassword(password)) {
    throw httpError(400, `Password must be ${MIN_PASSWORD_LENGTH}-${MAX_PASSWORD_LENGTH} characters long`);
  }

  const emailLower = String(email).toLowerCase().trim();
  const isPSG = emailLower.endsWith(psgEmailSuffix);

  await dbConnect();

  const existing = await User.findOne({ email: emailLower });
  if (existing) {
    throw httpError(409, 'Email already registered. Please login or reset password.');
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const token = makeToken();
  const tokenHash = sha256(token);
  const tokenExpires = new Date(Date.now() + 1000 * 60 * 60 * 24); // 24h

  let user;
  try {
    user = await User.create({
      name: name.trim(),
      email: emailLower,
      phone: phone.trim(),
      college: college.trim(),
      department,
      year,
      isPSG,
      passwordHash,
      general: { selected: general },
      workshop: { selected: workshop },
      verificationTokenHash: tokenHash,
      verificationTokenExpiresAt: tokenExpires,
      emailVerified: false
    });
  } catch (err) {
    // Two simultaneous requests can both pass the check above; the unique index decides.
    if (err?.code === 11000) {
      throw httpError(409, 'Email already registered. Please login or reset password.');
    }
    throw err;
  }

  const verifyUrl = `${getAppUrl()}/api/auth/verify?token=${token}`;

  const contentHtml =
    h2('Verify your email to complete registration') +
    p(`Hi <b>${escapeHtml(user.name)}</b>,`) +
    p('Please verify your email to complete your Yutira 2026 registration. After verification, you will receive your YUTIRA ID and the payment link.') +
    button(verifyUrl, 'Verify Email') +
    small('This link expires in 24 hours.');

  try {
    await sendMail({
      to: user.email,
      subject: 'Yutira 2026 — Verify your email',
      title: 'Verify your email',
      preheader: 'Complete your Yutira 2026 registration',
      contentHtml
    });
  } catch (e) {
    // Keep registration but inform user.
    console.error(e);
    return NextResponse.json({ ok: true, message: 'Registered, but failed to send email. Ask admin to resend verification.' });
  }

  return NextResponse.json({ ok: true });
});
