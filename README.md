<img src="public/yutira-logo.jpeg" alt="Yutira 2026 logo" width="280">

# Yutira Event Platform

[![CI](https://github.com/jafersathikb48/yutira-event-platform/actions/workflows/ci.yml/badge.svg)](https://github.com/jafersathikb48/yutira-event-platform/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)](LICENSE) ![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs&logoColor=white) ![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black) ![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose%209-47A248?style=flat-square&logo=mongodb&logoColor=white) ![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)

The registration and event-management site I built for Yutira 2026, the national technical symposium of the Department of Civil Engineering at PSG College of Technology (27 and 28 March 2026).

Participants registered with email verification, got a sequential YUTIRA ID, followed the payment instructions and submitted paper abstracts. The organisers used an admin dashboard to confirm payments, mark attendance, review abstracts and export the data. It handled **242 registrations** and **28 paper submissions** for the event.

<img src="docs/images/home.png" alt="Yutira 2026 home page with countdown">

The admin dashboard during the event:

<img src="docs/images/admin-stats.png" alt="Admin dashboard showing 242 total registrations, 142 general paid, 61 workshop paid and 28 paper submissions">

## Features

For participants, the registration form asks for name, college (from a searchable list or typed in), branch, year and whether they want General, Workshop or both, and shows the fee before they submit. PSG email addresses get the PSG rate. The verification link is valid for 24 hours. Once verified, they get a YUTIRA ID (like `YUTIRA0001`) by email along with the payment link.

Login uses a signed, HTTP-only cookie, and password reset works through an emailed link that's valid for 30 minutes. The participant dashboard shows payment status for the options they picked, attendance for day 1 and day 2, and their abstract. Abstracts are submitted as a link to a PDF (a Google Drive share link, for example) up to the deadline, and participants can follow the review status and remarks. The public side has pages for events, the workshop, paper presentation, sponsors, about, FAQ and contact, plus a countdown on the home page.

For organisers there's one admin account, set through environment variables. The admin dashboard shows counts of registrations, confirmed general and workshop payments, and paper submissions. Admins can:

- search participants by YUTIRA ID, name, email or phone, with quick filters (general or workshop payment pending for people who chose that option, attendance not marked) and paging
- mark general and workshop payments as paid or pending (payments were confirmed by hand) and mark attendance per day
- accept or reject abstracts with remarks
- download registrations, joined with paper submissions, as CSV or Excel

## How it works

YUTIRA IDs come from an atomic counter document in MongoDB, seeded from the highest existing ID, so two people verifying at the same moment still get different numbers. Verification also claims the token in one atomic update, so opening the link twice at once assigns one ID and sends one email.

Verification and reset tokens are random, and only their SHA-256 hashes are stored. Passwords are hashed with bcrypt. Admin routes need an admin token and return 401 or 403 without one, and participant routes reject the admin token with 403. Login, registration, forgot-password and reset-password are rate limited per client IP (429 with `Retry-After`).

CSV and Excel exports prefix any cell starting with `=`, `+`, `-` or `@`, so nothing a participant typed can run as a spreadsheet formula. Responses set `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` and a restrictive `Content-Security-Policy` covering framing, plugins, base URL and form targets.

Event content, fees, the payment link, the registration close time (26 March 2026) and the abstract deadline (22 March 2026) are all in `lib/data.js`. The two deadlines can be overridden with environment variables.

Built with Next.js 16 (App Router and route handlers), React 19, Tailwind CSS 3, MongoDB with Mongoose 9, `jsonwebtoken` and `bcryptjs`, Nodemailer over SMTP, and `csv-stringify` and SheetJS for exports. ESLint, Vitest and `mongodb-memory-server` for checks.

```text
app/
  api/
    auth/      register, verify, login, logout, forgot-password, reset-password
    me/        current session
    papers/    submit, mine
    admin/     overview, search, payment, attendance,
               paper-decision, papers-list, export, export-excel
  admin/ dashboard/ register/ login/ ...   pages (App Router)
components/    Navbar, Footer, Countdown, EventCard, Section
lib/
  data.js              events, workshop, fees, deadlines, payment link, sponsors
  mongodb.js           cached Mongoose connection
  auth.js              JWT, token hashing, cookie options
  requireAuth.js       requireAuth / requireAdmin / requireParticipant guards
  apiHandler.js        shared error handling for route handlers
  rateLimit.js         in-memory rate limits for the auth routes
  validation.js        input validation helpers
  registrationExport.js, exportSanitize.js   export rows, formula neutralising
  mailer.js            SMTP transport and email templates
  yutiraIdGenerator.js sequential ID generation
models/        User, PaperSubmission, Counter
public/        logos, sponsor images, PDF documents
tests/         unit tests and API tests against an in-memory MongoDB
```

## Running it

You need Node.js 20.9 or newer, a MongoDB database (local or hosted), and SMTP credentials if you want real emails to go out.

```bash
git clone https://github.com/jafersathikb48/yutira-event-platform.git
cd yutira-event-platform
npm install
cp .env.example .env
```

Fill in `.env`:

| Variable | What it's for |
|---|---|
| `APP_URL` | Public base URL with no trailing slash, used in email links and redirects (`http://localhost:3000` locally) |
| `JWT_SECRET` | Long random string for signing login cookies |
| `MONGODB_URI` | MongoDB connection string |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | The admin account (admin login is off if either is empty) |
| `EMAIL_ENABLED` | `true` sends email; `false` prints emails and their links to the server console |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` | SMTP settings |
| `SMTP_FROM_NAME` | Sender display name |
| `NEXT_PUBLIC_REGISTRATION_CLOSE_ISO` | Optional override for the registration close time (ISO 8601) |
| `NEXT_PUBLIC_PAPER_DEADLINE_ISO` | Optional override for the abstract deadline (ISO 8601) |

```bash
npm run dev      # dev server at http://localhost:3000
npm run build    # production build
npm start        # serve the production build
npm run lint
npm test
```

Registration closed on 26 March 2026, so to try the flows locally, set both deadline overrides to a future date (say `2099-01-01T00:00:00Z`) and `EMAIL_ENABLED=false`. Then register at `/register` and open the verification link printed in the server console. Log in at `/login` to see the YUTIRA ID, payment status and abstract form. Logging in with the admin credentials takes you to `/admin`, where you can manage payments, attendance and abstract decisions and download the exports.

## Tests

The tests cover the validation, export and rate-limit helpers, and call the route handlers against an in-memory MongoDB: registration, verification (including two simultaneous clicks on the link), login, password reset, abstract submission, admin authorisation, payments, attendance, abstract decisions and both exports. The first run downloads a MongoDB binary. On Windows, if the project is in a very long path, set `MONGOMS_DOWNLOAD_DIR` to a short folder.

GitHub Actions runs lint, tests and the production build on every push and pull request.

## Limitations

It was built for this one event: registration closed on 26 March 2026 and abstract submission on 22 March 2026. Payments were confirmed manually by the admin, and there's only one admin account. The rate limits live in memory, so they're per server instance and reset on restart.

Student coordinator and secretary contacts are shown as role placeholders ("Student Coordinator, +91 XXXXX XXXXX") so personal numbers stay out of the repo. The working contact is cea.civil@psgtech.ac.in.

## License

[MIT](LICENSE). The Yutira and PSG College of Technology logos, sponsor images and documents in `public/` belong to their owners and aren't covered by the MIT License.

Developed by Jafer Sathik B ([24i464@psgtech.ac.in](mailto:24i464@psgtech.ac.in), [@jafersathikb48](https://github.com/jafersathikb48)).
