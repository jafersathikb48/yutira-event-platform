<div align="center">

<img src="public/yutira-logo.jpeg" alt="Yutira 2026 logo" width="280">

# Yutira Event Platform

**Registration and event-management web app built for Yutira 2026, the national technical symposium of the Department of Civil Engineering, PSG College of Technology (27 and 28 March 2026).**

[![CI](https://github.com/jafersathikb48/yutira-event-platform/actions/workflows/ci.yml/badge.svg)](https://github.com/jafersathikb48/yutira-event-platform/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)](LICENSE) ![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs&logoColor=white) ![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black) ![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose%209-47A248?style=flat-square&logo=mongodb&logoColor=white) ![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)

[Overview](#overview) · [Features](#features) · [Architecture](#architecture) · [Getting Started](#getting-started) · [Usage](#usage) · [Testing](#testing) · [Limitations](#limitations)

</div>

---

## Overview

Participants register with email verification, receive a sequential YUTIRA ID, follow payment instructions and submit paper abstracts. Organisers use an admin dashboard to confirm payments, mark attendance, review abstracts and export data.

It ran Yutira 2026 with **242 registrations** and **28 paper submissions**.

## Features

### Participants

| Capability | Details |
|---|---|
| **Registration** | Name, college (searchable list or manual entry), branch, year, and General and/or Workshop selection, with a fee preview (PSG email addresses get the PSG rate). |
| **Email verification and ID** | The verification link is valid for 24 hours. After verification a YUTIRA ID (for example `YUTIRA0001`) is assigned and emailed together with the payment link. |
| **Secure login** | Signed, HTTP-only cookie; password reset by emailed link (valid for 30 minutes). |
| **Dashboard** | Payment status of the chosen options, attendance (day 1 and day 2) and abstract submission. |
| **Paper presentation** | Submit an abstract as a link to a PDF (for example a Google Drive share link) until the deadline and track the review status and remarks. |
| **Public pages** | Events, workshop, paper presentation, sponsors, about, FAQ and contact, plus a countdown on the home page. |

### Organisers (Admin)

| Capability | Details |
|---|---|
| **Admin account** | A single admin account configured through environment variables. |
| **Overview** | Counts of registrations, general and workshop payments confirmed, and paper submissions. |
| **Participant search** | Search by YUTIRA ID, name, email or phone, with quick filters (general or workshop payment pending among participants who chose that option, attendance not marked) and pagination. |
| **Payments and attendance** | Mark general and workshop payments as paid or pending (payments are confirmed manually) and mark attendance per day. |
| **Abstract review** | Accept or reject abstracts with remarks. |
| **Data export** | Download registrations (joined with paper submissions) as CSV or Excel. |

## Screenshots

<img src="docs/images/home.png" alt="Yutira 2026 home page with countdown">

Admin dashboard during Yutira 2026 (242 registrations, 28 paper submissions):

<img src="docs/images/admin-stats.png" alt="Admin dashboard showing 242 total registrations, 142 general paid, 61 workshop paid and 28 paper submissions">

## Tech Stack

| Area | Tools |
|---|---|
| Framework | Next.js 16 (App Router, route handlers) |
| UI | React 19, Tailwind CSS 3 |
| Database | MongoDB with Mongoose 9 |
| Authentication | JSON Web Tokens (`jsonwebtoken`) in an HTTP-only cookie, `bcryptjs` password hashing |
| Email | Nodemailer over SMTP |
| Exports | `csv-stringify`, SheetJS (`xlsx`) |
| Quality | ESLint (`eslint-config-next`), Vitest, `mongodb-memory-server`, GitHub Actions |

## Architecture

### Project Structure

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

### How It Works

- YUTIRA IDs come from an atomic counter document in MongoDB, seeded from the highest existing ID, so simultaneous verifications receive different numbers.
- Verification claims the token in a single atomic update, so opening the link twice at the same time still assigns one ID and sends one email.
- Verification and reset tokens are random values; only their SHA-256 hashes are stored. Passwords are hashed with bcrypt.
- Admin API routes require an admin token and return 401 or 403 otherwise; participant routes reject the admin token with 403.
- Login, registration, forgot-password and reset-password are rate limited per client IP (HTTP 429 with `Retry-After`).
- CSV and Excel exports prefix cells that start with `=`, `+`, `-` or `@` so participant input cannot run as a spreadsheet formula.
- Responses carry `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` and a restrictive `Content-Security-Policy` (framing, plugins, base URL and form targets).
- Event content, fees, the payment link, the registration close time (26 March 2026) and the abstract deadline (22 March 2026) are defined in `lib/data.js`; the two deadlines can be overridden with environment variables.

## Getting Started

### Prerequisites

- Node.js 20.9 or newer and npm
- A MongoDB database (local or hosted)
- SMTP credentials if you want to send real emails

### Installation

```bash
git clone https://github.com/jafersathikb48/yutira-event-platform.git
cd yutira-event-platform
npm install
```

### Configuration

Copy `.env.example` to `.env` and fill in the values:

| Variable | Description |
|---|---|
| `APP_URL` | Public base URL without a trailing slash, used in email links and redirects (`http://localhost:3000` locally) |
| `JWT_SECRET` | Long random string used to sign login cookies |
| `MONGODB_URI` | MongoDB connection string |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Credentials of the single admin account (admin login is disabled if either is empty) |
| `EMAIL_ENABLED` | `true` to send email; `false` to print emails and their links to the server console |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` | SMTP settings |
| `SMTP_FROM_NAME` | Sender display name |
| `NEXT_PUBLIC_REGISTRATION_CLOSE_ISO` | Optional. Overrides the registration close time (ISO 8601), for example to try the flows locally |
| `NEXT_PUBLIC_PAPER_DEADLINE_ISO` | Optional. Overrides the abstract submission deadline (ISO 8601) |

### Run

```bash
npm run dev      # development server at http://localhost:3000
npm run build    # production build
npm start        # serve the production build
npm run lint     # ESLint
npm test         # unit and API tests
```

## Usage

1. Registration closed on 26 March 2026. To try it locally, set future dates in `NEXT_PUBLIC_REGISTRATION_CLOSE_ISO` and `NEXT_PUBLIC_PAPER_DEADLINE_ISO` (for example `2099-01-01T00:00:00Z`) and `EMAIL_ENABLED=false`. Then open `/register`, submit the form and open the verification link that is printed in the server console.
2. Log in at `/login` to see the YUTIRA ID, payment status and abstract submission.
3. Log in with the admin credentials to be redirected to `/admin`, where payments, attendance and abstract decisions are managed and the CSV or Excel export can be downloaded.

## Testing

```bash
npm run lint
npm test
```

The tests cover the validation, export and rate-limit helpers, and call the route handlers against an in-memory MongoDB (`mongodb-memory-server`): registration, verification (including two simultaneous clicks on the link), login, password reset, abstract submission, admin authorisation, payments, attendance, abstract decisions and both exports. The first run downloads a MongoDB server binary. On Windows, if the project sits in a very long path, set `MONGOMS_DOWNLOAD_DIR` to a short folder.

GitHub Actions runs lint, tests and the production build on every push and pull request.

## Limitations

- Built for Yutira 2026: registration closed on 26 March 2026 and abstract submission on 22 March 2026.
- Payments are confirmed manually by the admin.
- There is a single admin account.
- Student coordinator and secretary contacts are shown as role placeholders (for example "Student Coordinator, +91 XXXXX XXXXX") to keep personal numbers out of the repository; the working contact is cea.civil@psgtech.ac.in.
- Rate limits are kept in memory, so they apply per server instance and reset on restart.

## License

Released under the [MIT License](LICENSE). The Yutira and PSG College of Technology logos, sponsor images and documents in `public/` belong to their respective owners and are not covered by the MIT License.

## Author

**Jafer Sathik B** (developer) · [24i464@psgtech.ac.in](mailto:24i464@psgtech.ac.in) · [@jafersathikb48](https://github.com/jafersathikb48)
