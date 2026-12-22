import { NextResponse } from 'next/server';

import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { requireAdmin } from '@/lib/requireAuth';
import { apiHandler, httpError, readJson } from '@/lib/apiHandler';
import { isValidObjectId } from '@/lib/validation';

export const POST = apiHandler(async (req) => {
  await requireAdmin();
  const { userId, kind, paid } = await readJson(req);
  if (!isValidObjectId(userId) || !['general', 'workshop'].includes(kind)) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }

  await dbConnect();

  const update = {};
  update[`${kind}.paymentStatus`] = paid ? 'paid' : 'pending';
  update[`${kind}.paidAt`] = paid ? new Date() : null;

  const user = await User.findByIdAndUpdate(userId, { $set: update }).select('_id').lean();
  if (!user) throw httpError(404, 'User not found');

  return NextResponse.json({ ok: true });
});
