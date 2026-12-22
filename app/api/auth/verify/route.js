import { NextResponse } from 'next/server';

import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { sha256 } from '@/lib/auth';
import { generateNextYutiraId } from '@/lib/yutiraIdGenerator';
import { escapeHtml, sendMail, h2, p, button, small } from '@/lib/mailer';
import { PAYMENT_LINK } from '@/lib/data';
import { getAppUrl } from '@/lib/appUrl';
import { apiHandler } from '@/lib/apiHandler';

export const GET = apiHandler(async (req) => {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get('token');

  if (!token || token.length > 200) {
    return NextResponse.redirect(new URL('/login?verified=0', getAppUrl()));
  }

  await dbConnect();

  // Claim the token atomically: if the link is opened twice at once, only one
  // request flips emailVerified, so only one YUTIRA ID and one email go out.
  const user = await User.findOneAndUpdate(
    {
      verificationTokenHash: sha256(token),
      verificationTokenExpiresAt: { $gt: new Date() },
      emailVerified: false
    },
    {
      $set: { emailVerified: true },
      $unset: { verificationTokenHash: 1, verificationTokenExpiresAt: 1 }
    },
    { returnDocument: 'after' }
  );

  if (!user) {
    return NextResponse.redirect(new URL('/login?verified=0', getAppUrl()));
  }

  if (!user.yutiraId) {
    const yutiraId = await generateNextYutiraId();
    // Only set the ID if none was assigned in the meantime.
    const updated = await User.findOneAndUpdate(
      { _id: user._id, yutiraId: { $exists: false } },
      { $set: { yutiraId } },
      { returnDocument: 'after' }
    );
    if (updated) user.yutiraId = updated.yutiraId;
  }

  const baseUrl = getAppUrl();

  const contentHtml =
    h2('Registration verified — your YUTIRA ID is ready') +
    p(`Hi <b>${escapeHtml(user.name)}</b>,`) +
    p(`Your YUTIRA ID: <b>${user.yutiraId}</b>`) +
    p('Payment link (as per instructions):') +
    button(PAYMENT_LINK, 'Open Payment Link') +
    p('<b>Important:</b> Fill the same <b>Name</b> and <b>Mobile number</b> that you used for registration while paying.') +
    small(`After payment, it will be verified manually by the faculty advisor. You can login anytime at ${baseUrl}/login.`);

  try {
    await sendMail({
      to: user.email,
      subject: 'Yutira 2026 — Registration verified (YUTIRA ID inside)',
      title: 'Registration Verified',
      preheader: 'Your YUTIRA ID and payment link',
      contentHtml
    });
  } catch (e) {
    console.error(e);
  }

  return NextResponse.redirect(new URL('/login?verified=1', getAppUrl()));
});
