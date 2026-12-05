<div align="center">

<img src="public/yutira-logo.jpeg" alt="Yutira 2026 logo" width="280">

# Yutira Event Platform

**Registration and event-management web app built for Yutira 2026, the national technical symposium of the Department of Civil Engineering, PSG College of Technology (27 and 28 March 2026).**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)](LICENSE) ![Next.js](https://img.shields.io/badge/Next.js-14-000000?style=flat-square&logo=nextdotjs&logoColor=white) ![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black) ![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose%208-47A248?style=flat-square&logo=mongodb&logoColor=white) ![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)

[Overview](#overview) · [Features](#features) · [Architecture](#architecture) · [Getting Started](#getting-started) · [Usage](#usage) · [Limitations](#limitations)

</div>

---

## Overview

Participants register with email verification, receive a sequential YUTIRA ID, follow payment instructions and submit paper abstracts. Organisers use an admin dashboard to confirm payments, mark attendance, review abstracts and export data.

## Features

### Participants

| Capability | Details |
|---|---|
| **Registration** | Name, college (searchable list or manual entry), branch, year, and General and/or Workshop selection, with a fee preview (PSG email addresses get the PSG rate). |
| **Email verification and ID** | After verification a YUTIRA ID (for example `YUTIRA0001`) is assigned and emailed together with the payment link. |
| **Secure login** | Signed, HTTP-only cookie; password reset by emailed link (valid for 30 minutes). |
| **Dashboard** | Payment status, attendance (day 1 and day 2) and abstract submission. |
| **Paper presentation** | Submit an abstract as a link to a PDF (for example a Google Drive share link) until the deadline and track the review status and remarks. |
| **Public pages** | Events, workshop, paper presentation, sponsors, about, FAQ and contact, plus a countdown on the home page. |

### Organisers (Admin)

| Capability | Details |
|---|---|
| **Admin account** | A single admin account configured through environment variables. |
| **Overview** | Counts of registrations, general and workshop payments confirmed, and paper submissions. |
| **Participant search** | Search by YUTIRA ID, name, email or phone, with quick filters (general or workshop payment pending, attendance not marked) and pagination. |
| **Payments and attendance** | Mark general and workshop payments as paid or pending (payments are confirmed manually) and mark attendance per day. |
| **Abstract review** | Accept or reject abstracts with remarks. |
| **Data export** | Download registrations (joined with paper submissions) as CSV or Excel. |

<!--
SCREENSHOTS: add your own images to docs/images/, then remove the comment markers
around this block. Use test accounts only; do not show real participant data.

## Screenshots

| Home page | Participant dashboard |
|---|---|
| <img src="docs/images/home.png" alt="Yutira 2026 home page with countdown"> | <img src="docs/images/dashboard.png" alt="Participant dashboard with YUTIRA ID, payment status and abstract submission"> |

| Registration | Admin dashboard |
|---|---|
| <img src="docs/images/register.png" alt="Registration form with fee preview"> | <img src="docs/images/admin.png" alt="Admin dashboard with participant search and payment controls"> |
-->

## Tech Stack

| Area | Tools |
|---|---|
| Framework | Next.js 14 (App Router, route handlers) |
| UI | React 18, Tailwind CSS 3 |
| Database | MongoDB with Mongoose 8 |
| Authentication | JSON Web Tokens (`jsonwebtoken`) in an HTTP-only cookie, `bcryptjs` password hashing |
| Email | Nodemailer over SMTP |
| Exports | `csv-stringify`, `xlsx` |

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
  requireAuth.js       requireAuth / requireAdmin guards
  apiHandler.js        shared error handling for route handlers
  validation.js        input validation helpers
  mailer.js            SMTP transport and email templates
  yutiraIdGenerator.js sequential ID generation
models/        User, PaperSubmission, Counter
public/        logos, sponsor images, PDF documents
```

### How It Works

- YUTIRA IDs come from an atomic counter document in MongoDB, seeded from the highest existing ID, so simultaneous verifications receive different numbers.
- Verification and reset tokens are random values; only their SHA-256 hashes are stored.
- Admin API routes require an admin token and return 401 or 403 otherwise.
- Event content, fees, the payment link, the registration close time (26 March 2026) and the abstract deadline (22 March 2026) are defined in `lib/data.js`.

## Getting Started

### Prerequisites

- Node.js 18.17 or newer and npm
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

### Run

```bash
npm run dev      # development server at http://localhost:3000
npm run build    # production build
npm start        # serve the production build
```

## Usage

1. Registration closed on 26 March 2026. To try it locally, first set a future `REGISTRATION_CLOSE_ISO` in `lib/data.js`. Then open `/register`, submit the form and verify the email link. With `EMAIL_ENABLED=false` the link is printed in the server console.
2. Log in at `/login` to see the YUTIRA ID, payment status and abstract submission.
3. Log in with the admin credentials to be redirected to `/admin`, where payments, attendance and abstract decisions are managed and the CSV or Excel export can be downloaded.

## Limitations

- Built for Yutira 2026: registration closed on 26 March 2026 and abstract submission on 22 March 2026.
- Payments are confirmed manually by the admin.
- There is a single admin account.

## License

Released under the [MIT License](LICENSE). The Yutira and PSG College of Technology logos, sponsor images and documents in `public/` belong to their respective owners and are not covered by the MIT License.

## Author

**Jafer Sathik B** · [@jafersathikb48](https://github.com/jafersathikb48)
