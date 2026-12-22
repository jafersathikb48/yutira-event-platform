import { httpError } from '@/lib/apiHandler';

// Small fixed-window rate limiter kept in process memory. It slows down
// password guessing and email flooding on a single server instance; it is not
// shared between instances and resets when the server restarts.
const buckets = new Map();
const MAX_BUCKETS = 10000;

export function clientIp(req) {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return req.headers.get('x-real-ip')?.trim() || 'unknown';
}

export function hit(key, { limit, windowMs }, now = Date.now()) {
  let bucket = buckets.get(key);
  if (!bucket || now >= bucket.resetAt) {
    if (buckets.size >= MAX_BUCKETS) {
      for (const [k, b] of buckets) {
        if (now >= b.resetAt) buckets.delete(k);
      }
      if (buckets.size >= MAX_BUCKETS) buckets.clear();
    }
    bucket = { count: 0, resetAt: now + windowMs };
    buckets.set(key, bucket);
  }
  bucket.count += 1;
  return {
    allowed: bucket.count <= limit,
    retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000))
  };
}

// Throws a 429 error when the caller's IP has used up the allowance for `name`.
export function enforceRateLimit(req, name, options) {
  const { allowed, retryAfterSeconds } = hit(`${name}:${clientIp(req)}`, options);
  if (!allowed) {
    const err = httpError(429, 'Too many requests. Please try again later.');
    err.retryAfter = retryAfterSeconds;
    throw err;
  }
}

export function resetRateLimits() {
  buckets.clear();
}

// Limits are per client IP. They are generous because many participants can
// share one campus network address.
export const RATE_LIMITS = {
  login: { limit: 30, windowMs: 15 * 60 * 1000 },
  register: { limit: 30, windowMs: 60 * 60 * 1000 },
  forgotPassword: { limit: 10, windowMs: 60 * 60 * 1000 },
  resetPassword: { limit: 20, windowMs: 15 * 60 * 1000 }
};
