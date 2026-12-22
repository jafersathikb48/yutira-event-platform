process.env.JWT_SECRET = 'test-secret-for-vitest-only';
process.env.EMAIL_ENABLED = 'false';
process.env.APP_URL = 'http://localhost:3000';
process.env.ADMIN_EMAIL = 'admin@example.test';
process.env.ADMIN_PASSWORD = 'admin-test-password';
// The real Yutira 2026 deadlines have passed; move them so the flows can run.
process.env.NEXT_PUBLIC_REGISTRATION_CLOSE_ISO = '2999-01-01T00:00:00Z';
process.env.NEXT_PUBLIC_PAPER_DEADLINE_ISO = '2999-01-01T00:00:00Z';
