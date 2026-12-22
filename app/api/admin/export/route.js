import { NextResponse } from 'next/server';
import { stringify } from 'csv-stringify/sync';

import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import PaperSubmission from '@/models/PaperSubmission';
import { requireAdmin } from '@/lib/requireAuth';
import { buildRegistrationRows } from '@/lib/registrationExport';
import { apiHandler } from '@/lib/apiHandler';

export const GET = apiHandler(async () => {
  await requireAdmin();
  await dbConnect();

  const users = await User.find({}).sort({ createdAt: -1 }).lean();
  const papers = await PaperSubmission.find({}).lean();

  const csv = stringify(buildRegistrationRows(users, papers), {
    header: true,
    cast: { boolean: (value) => (value ? 'yes' : 'no') }
  });

  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="yutira-registrations.csv"'
    }
  });
});
