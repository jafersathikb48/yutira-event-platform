import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import PaperSubmission from '@/models/PaperSubmission';
import { requireAdmin } from '@/lib/requireAuth';
import { apiHandler } from '@/lib/apiHandler';

export const GET = apiHandler(async () => {
  requireAdmin();
  await dbConnect();

  // Works with either createdAt or submittedAt (whichever exists)
  const papers = await PaperSubmission.find({})
    .sort({ createdAt: -1, submittedAt: -1 })
    .lean();

  return NextResponse.json({ papers });
});
