const DEFAULT_APP_URL = 'https://yutira.psgtech.ac.in';

// Public base URL used in emails and redirects, without a trailing slash.
export function getAppUrl() {
  return (process.env.APP_URL || DEFAULT_APP_URL).trim().replace(/\/+$/, '');
}
