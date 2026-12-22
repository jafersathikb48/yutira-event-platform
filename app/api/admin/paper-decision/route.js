import { NextResponse } from 'next/server';

import dbConnect from '@/lib/mongodb';
import PaperSubmission from '@/models/PaperSubmission';
import { requireAdmin } from '@/lib/requireAuth';
import { apiHandler, readJson } from '@/lib/apiHandler';

export const POST = apiHandler(async (req) => {
  await requireAdmin();
  const { yutiraId, status, remarks } = await readJson(req);

  if (typeof yutiraId !== 'string' || !yutiraId || !['submitted', 'accepted', 'rejected'].includes(status)) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }

  await dbConnect();

  const paper = await PaperSubmission.findOneAndUpdate(
    { yutiraId },
    { $set: { status, remarks: String(remarks || '').trim().slice(0, 1000) } },
    { returnDocument: 'after' }
  );

  if (!paper) return NextResponse.json({ error: 'No submission found for this YUTIRA ID' }, { status: 404 });

  return NextResponse.json({ ok: true });
});
