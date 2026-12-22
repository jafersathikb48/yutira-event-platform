import { NextResponse } from 'next/server';

import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { requireAdmin } from '@/lib/requireAuth';
import { apiHandler } from '@/lib/apiHandler';

// Never send credential or token hashes to the browser.
const HIDDEN_FIELDS =
  '-passwordHash -verificationTokenHash -verificationTokenExpiresAt -resetTokenHash -resetTokenExpiresAt';

const FILTERS = {
  // Pending means the participant chose the option but has not been marked paid.
  general_pending: { 'general.selected': true, 'general.paymentStatus': { $ne: 'paid' } },
  workshop_pending: { 'workshop.selected': true, 'workshop.paymentStatus': { $ne: 'paid' } },
  day1_not_marked: { 'attendance.day1': { $ne: true } },
  day2_not_marked: { 'attendance.day2': { $ne: true } },
  all_users: {}
};

function escapeRegex(input) {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function toInt(value, fallback) {
  const n = parseInt(value, 10);
  return Number.isFinite(n) ? n : fallback;
}

export const GET = apiHandler(async (req) => {
  await requireAdmin();

  const { searchParams } = new URL(req.url);

  const q = (searchParams.get('q') || '').trim().slice(0, 100);
  const filter = (searchParams.get('filter') || '').trim();

  const page = Math.max(1, toInt(searchParams.get('page'), 1));
  const limit = Math.min(200, Math.max(10, toInt(searchParams.get('limit'), 50))); // safety cap
  const skip = (page - 1) * limit;

  // Nothing requested: return an empty page instead of listing everyone.
  if (!q && !filter) {
    return NextResponse.json({ results: [], page: 1, limit, total: 0, totalPages: 1 });
  }

  await dbConnect();

  let mongoQuery = { ...(FILTERS[filter] || {}) };

  if (q) {
    const regex = new RegExp(escapeRegex(q), 'i');
    mongoQuery = {
      ...mongoQuery,
      $or: [{ yutiraId: regex }, { name: regex }, { email: regex }, { phone: regex }]
    };
  }

  const total = await User.countDocuments(mongoQuery);

  const results = await User.find(mongoQuery)
    .select(HIDDEN_FIELDS)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  return NextResponse.json({
    results,
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit))
  });
});
