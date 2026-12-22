import { NextResponse } from 'next/server';
import * as XLSX from 'xlsx';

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

  const worksheet = XLSX.utils.json_to_sheet(buildRegistrationRows(users, papers));
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Registrations');

  const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

  return new NextResponse(buffer, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': 'attachment; filename="yutira-registrations.xlsx"'
    }
  });
});
