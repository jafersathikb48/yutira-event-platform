// Spreadsheet apps treat cells starting with these characters as formulas.
// Prefix them with an apostrophe so exported participant input stays plain text.
const FORMULA_PREFIX = /^[=+\-@\t\r]/;

export function sanitizeCell(value) {
  if (typeof value !== 'string') return value;
  return FORMULA_PREFIX.test(value) ? `'${value}` : value;
}

export function sanitizeRecord(record) {
  return Object.fromEntries(Object.entries(record).map(([key, value]) => [key, sanitizeCell(value)]));
}
