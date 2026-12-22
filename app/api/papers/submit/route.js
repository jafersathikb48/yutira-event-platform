import { NextResponse } from 'next/server';

import dbConnect from '@/lib/mongodb';
import PaperSubmission from '@/models/PaperSubmission';
import User from '@/models/User';
import { requireParticipant } from '@/lib/requireAuth';
import { paperPresentation } from '@/lib/data';
import years from '@/lib/years';
import { apiHandler, httpError, readJson } from '@/lib/apiHandler';
import { isHttpsUrl, isNonEmptyString } from '@/lib/validation';

export const POST = apiHandler(async (req) => {
  const payload = await requireParticipant();
  const body = await readJson(req);
  const { title, degree, yearOfStudy, otherAuthors, pdfUrl } = body;

  if (!title || !degree || !yearOfStudy || !otherAuthors || !pdfUrl) {
    throw httpError(400, 'Missing fields');
  }

  if (!isNonEmptyString(title, 200)) throw httpError(400, 'Title must be 200 characters or fewer');
  if (!isNonEmptyString(degree, 100)) throw httpError(400, 'Invalid degree');
  if (!years.includes(yearOfStudy)) throw httpError(400, 'Invalid year of study');
  if (!isNonEmptyString(otherAuthors, 500)) throw httpError(400, 'Author details must be 500 characters or fewer');
  // pdfUrl is rendered as a link for admins, so only plain https links are accepted.
  if (!isHttpsUrl(pdfUrl)) throw httpError(400, 'Abstract PDF link must be a valid https URL');

  // Deadline check
  if (Date.now() > new Date(paperPresentation.deadlineISO).getTime()) {
    throw httpError(403, 'Abstract submission deadline has passed.');
  }

  await dbConnect();

  const user = await User.findById(payload.sub).lean();
  if (!user) throw httpError(404, 'User not found');

  if (!user.yutiraId) throw httpError(400, 'Your YUTIRA ID is not generated yet.');

  const existing = await PaperSubmission.findOne({ yutiraId: user.yutiraId }).lean();
  if (existing && (existing.status === 'accepted' || existing.status === 'rejected')) {
    throw httpError(403, 'Cannot resubmit after a decision has been made.');
  }

  const created = await PaperSubmission.findOneAndUpdate(
    { yutiraId: user.yutiraId },
    {
      yutiraId: user.yutiraId,
      userEmail: user.email,
      userName: user.name,
      title: title.trim(),
      degree: degree.trim(),
      yearOfStudy,
      otherAuthors: otherAuthors.trim(),
      pdfUrl: pdfUrl.trim(),
      status: 'submitted'
    },
    { upsert: true, returnDocument: 'after' }
  ).lean();

  return NextResponse.json({
    title: created.title,
    status: created.status,
    remarks: created.remarks,
    pdfUrl: created.pdfUrl
  });
});
