export const MIN_PASSWORD_LENGTH = 8;
// bcrypt only uses the first 72 bytes of a password.
export const MAX_PASSWORD_LENGTH = 72;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const OBJECT_ID_RE = /^[a-f\d]{24}$/i;

export function isNonEmptyString(value, max = 200) {
  return typeof value === 'string' && value.trim().length > 0 && value.trim().length <= max;
}

export function isValidEmail(value) {
  return typeof value === 'string' && value.length <= 254 && EMAIL_RE.test(value.trim());
}

export function isValidPhone(value) {
  return typeof value === 'string' && /^[0-9+()\-\s]{7,20}$/.test(value.trim());
}

export function isValidPassword(value) {
  return (
    typeof value === 'string' &&
    value.length >= MIN_PASSWORD_LENGTH &&
    value.length <= MAX_PASSWORD_LENGTH
  );
}

export function isHttpsUrl(value) {
  if (typeof value !== 'string' || value.length > 2000) return false;
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}

export function isValidObjectId(value) {
  return typeof value === 'string' && OBJECT_ID_RE.test(value);
}
