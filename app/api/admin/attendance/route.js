import { NextResponse } from 'next/server';

import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { requireAdmin } from '@/lib/requireAuth';
import { apiHandler, httpError, readJson } from '@/lib/apiHandler';
import { isValidObjectId } from '@/lib/validation';

export const POST = apiHandler(async (req) => {
  await requireAdmin();
  const { userId, day, value } = await readJson(req);
  if (!isValidObjectId(userId) || !['day1', 'day2'].includes(day)) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }

  await dbConnect();

  const user = await User.findByIdAndUpdate(userId, { $set: { [`attendance.${day}`]: !!value } })
    .select('_id')
    .lean();
  if (!user) throw httpError(404, 'User not found');

  return NextResponse.json({ ok: true });
});
