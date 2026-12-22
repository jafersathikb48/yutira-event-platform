import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import PaperSubmission from '@/models/PaperSubmission';
import { requireAdmin } from '@/lib/requireAuth';
import { apiHandler } from '@/lib/apiHandler';

export const GET = apiHandler(async () => {
  await requireAdmin();
  await dbConnect();

  // The schema maps createdAt to submittedAt, so sort on that field.
  const papers = await PaperSubmission.find({}).sort({ submittedAt: -1 }).lean();

  return NextResponse.json({ papers });
});
