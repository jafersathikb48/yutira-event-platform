import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

import { getAuthCookieOptions } from '@/lib/auth';
import { AUTH_COOKIE } from '@/lib/requireAuth';

export async function POST() {
  (await cookies()).set(AUTH_COOKIE, '', { ...getAuthCookieOptions(), maxAge: 0 });
  return NextResponse.json({ ok: true });
}
