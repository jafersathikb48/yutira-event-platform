import jwt from 'jsonwebtoken';
import crypto from 'crypto';

// Read the secret lazily so `next build` does not fail when env vars are absent.
function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('Please define JWT_SECRET in .env');
  }
  return secret;
}

export function signJwt(payload, expiresIn = '7d') {
  return jwt.sign(payload, getJwtSecret(), { expiresIn, algorithm: 'HS256' });
}

export function verifyJwt(token) {
  return jwt.verify(token, getJwtSecret(), { algorithms: ['HS256'] });
}

export function makeToken() {
  return crypto.randomBytes(32).toString('hex');
}

export function sha256(input) {
  return crypto.createHash('sha256').update(input).digest('hex');
}

// Compare secrets in constant time (hashing first so lengths always match).
export function safeEqual(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

export function getAuthCookieOptions() {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7
  };
}
