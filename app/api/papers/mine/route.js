import { NextResponse } from 'next/server';

import dbConnect from '@/lib/mongodb';
import PaperSubmission from '@/models/PaperSubmission';
import User from '@/models/User';
import { requireParticipant } from '@/lib/requireAuth';
import { apiHandler } from '@/lib/apiHandler';

export const GET = apiHandler(async () => {
  const payload = await requireParticipant();

  await dbConnect();

  const user = await User.findById(payload.sub).lean();
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

  const paper = await PaperSubmission.findOne({ yutiraId: user.yutiraId }).lean();
  if (!paper) return NextResponse.json({ error: 'No submission' }, { status: 404 });

  return NextResponse.json({
    title: paper.title,
    status: paper.status,
    remarks: paper.remarks,
    pdfUrl: paper.pdfUrl
  });
});
