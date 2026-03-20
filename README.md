# Yutira Event Platform

Registration and event-management web application for **Yutira 2026**, the national technical symposium of the Department of Civil Engineering, PSG College of Technology (27 and 28 March 2026).

Participants register with email verification, receive a sequential YUTIRA ID, follow payment instructions and submit paper abstracts. Organisers use an admin dashboard to confirm payments, mark attendance, review abstracts and export data.

## Features

**Participants**
- Registration with name, college (searchable list or manual entry), branch, year, and General and/or Workshop selection, with a fee preview (PSG email addresses get the PSG rate).
- Email verification, after which a YUTIRA ID (for example `YUTIRA0001`) is assigned and emailed together with the payment link.
- Login with a signed, HTTP-only cookie; password reset by emailed link (valid for 30 minutes).
- Dashboard with payment status, attendance (day 1 / day 2) and abstract submission.
- Paper presentation: submit an abstract as a link to a PDF (for example a Google Drive share link) until the deadline and track the review status and remarks.
- Public pages for events, workshop, paper presentation, sponsors, about, FAQ and contact, plus a countdown on the home page.

**Organisers (admin)**
- Single admin account configured through environment variables.
- Overview counts: registrations, general and workshop payments confirmed, paper submissions.
- Participant search by YUTIRA ID, name, email or phone with quick filters (general or workshop payment pending, attendance not marked) and pagination.
- Mark general and workshop payments as paid or pending (payments are confirmed manually) and mark attendance per day.
- Accept or reject abstracts with remarks.
- Download registrations (joined with paper submissions) as CSV or Excel.

## Technology Stack

| Area | Technology |
|---|---|
| Framework | Next.js 14 (App Router, route handlers) |
| UI | React 18, Tailwind CSS 3 |
| Database | MongoDB with Mongoose 8 |
| Authentication | JSON Web Tokens (`jsonwebtoken`) in an HTTP-only cookie, `bcryptjs` password hashing |
| Email | Nodemailer over SMTP |
| Exports | `csv-stringify`, `xlsx` |

## Architecture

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

Notes on how it works:
- YUTIRA IDs come from an atomic counter document in MongoDB, seeded from the highest existing ID, so simultaneous verifications receive different numbers.
- Verification and reset tokens are random values; only their SHA-256 hashes are stored.
- Admin API routes require an admin token and return 401/403 otherwise.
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

1. Open `/register`, submit the form and verify the email link. With `EMAIL_ENABLED=false` the link is printed in the server console.
2. Log in at `/login` to see the YUTIRA ID, payment status and abstract submission.
3. Log in with the admin credentials to be redirected to `/admin`, where payments, attendance and abstract decisions are managed and the CSV or Excel export can be downloaded.

## License

Released under the [MIT License](LICENSE).

## Author

Jafer Sathik B - [github.com/jafersathikb48](https://github.com/jafersathikb48)
