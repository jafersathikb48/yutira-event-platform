import { cookies } from 'next/headers';
import { verifyJwt } from '@/lib/auth';
import { httpError } from '@/lib/apiHandler';
import { isValidObjectId } from '@/lib/validation';

export const AUTH_COOKIE = 'yutira_token';

export async function getAuthPayload() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE)?.value;
  if (!token) return null;
  try {
    return verifyJwt(token);
  } catch {
    return null;
  }
}

export async function requireAuth() {
  const payload = await getAuthPayload();
  if (!payload) throw httpError(401, 'Unauthorized');
  return payload;
}

export async function requireAdmin() {
  const payload = await requireAuth();
  if (payload.role !== 'admin') throw httpError(403, 'Forbidden');
  return payload;
}

// Participant-only routes look the user up by id. The admin token carries an
// email as its subject, so reject it here instead of failing the database cast.
export async function requireParticipant() {
  const payload = await requireAuth();
  if (payload.role !== 'user' || !isValidObjectId(payload.sub)) {
    throw httpError(403, 'Only participant accounts can use this');
  }
  return payload;
}
