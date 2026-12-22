import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import PaperSubmission from '@/models/PaperSubmission';
import { requireAdmin } from '@/lib/requireAuth';
import { apiHandler } from '@/lib/apiHandler';

export const GET = apiHandler(async () => {
  await requireAdmin();
  await dbConnect();

  const [totalUsers, generalPaid, workshopPaid, totalPapers] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ 'general.paymentStatus': 'paid' }),
    User.countDocuments({ 'workshop.paymentStatus': 'paid' }),
    PaperSubmission.countDocuments()
  ]);

  return NextResponse.json({ totalUsers, generalPaid, workshopPaid, totalPapers });
});
