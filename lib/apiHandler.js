import { NextResponse } from 'next/server';

export function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

export async function readJson(req) {
  try {
    return await req.json();
  } catch {
    throw httpError(400, 'Invalid JSON body');
  }
}

// Wraps a route handler so thrown errors become JSON responses.
// Errors carrying a 4xx status (for example from requireAuth/requireAdmin)
// keep their message; anything else is logged and reported as a generic 500.
export function apiHandler(handler) {
  return async (...args) => {
    try {
      return await handler(...args);
    } catch (err) {
      const status = Number.isInteger(err?.status) ? err.status : 500;
      if (status >= 500) {
        console.error(err);
        return NextResponse.json({ error: 'Internal server error' }, { status });
      }
      const headers = err.retryAfter ? { 'Retry-After': String(err.retryAfter) } : undefined;
      return NextResponse.json({ error: err.message }, { status, headers });
    }
  };
}
