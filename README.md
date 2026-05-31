# RFID Registration System

Paperless application system for motorcycle gate access RFID stickers. Applicants submit their Driver's License and OR/CR online, an assessor reviews digitally, and payment is handled online or over-the-counter.

## Tech Stack

| Layer | What |
|---|---|
| **Runtime** | Node.js |
| **Web framework** | Express |
| **Templating** | EJS + express-ejs-layouts |
| **Database** | PostgreSQL |
| **File uploads** | Multer |
| **Auth** | Session-based (express-session + bcryptjs) |
| **Frontend** | Bootstrap 5 (CDN, no build step) |

## Setup

### Prerequisites

- Node.js 18+
- PostgreSQL 15+

### Installation

```sh
# 1. Create the database
psql -U postgres -c "CREATE DATABASE rfid_registration;"

# 2. Run schema and seed
psql -U postgres -d rfid_registration -f db/schema.sql
psql -U postgres -d rfid_registration -f db/seed.sql

# 3. Install dependencies
npm install

# 4. Configure environment
# Edit .env — set your DB_PASSWORD

# 5. Start the server
npm start
```

Open http://localhost:3000.

### Default Admin Login

| Field | Value |
|---|---|
| **Email** | `admin@rfid.local` |
| **Password** | `admin123` |

## Project Structure

```
rfid-registration-system/
├── server.js              # Entry point
├── config/database.js     # PostgreSQL connection pool
├── db/
│   ├── schema.sql         # 6 tables + indexes
│   └── seed.sql           # Admin user + 10 RFID stickers
├── middleware/
│   ├── auth.js            # requireAuth + requireRole()
│   ├── guest.js           # Redirect logged-in users
│   └── upload.js          # Multer file upload config
├── models/                # user, vehicle, application, document, rfid, payment
├── controllers/           # auth, application, admin
├── routes/                # index, auth, applications, admin
├── views/
│   ├── layouts/main.ejs   # Bootstrap 5 layout
│   ├── partials/          # navbar, footer
│   ├── auth/              # login, register
│   ├── applications/      # new, show, track, my
│   └── admin/             # dashboard, applications, detail, rfid, payments
├── services/              # payment, rfid, notification
├── utils/helpers.js       # Reference/generator helpers
├── public/                # CSS, JS
└── uploads/               # Uploaded DL / OR/CR files
```

## User Roles & Flows

### Applicant
1. Register / Login
2. Submit application — fill vehicle info, upload DL and OR/CR
3. Track application status by reference number

### Assessor
1. Login (admin dashboard)
2. Review submitted applications
3. View uploaded documents side-by-side
4. Approve or Reject with notes

### Cashier
1. View payment queue
2. Mark over-the-counter payments as verified
3. System auto-assigns an available RFID sticker

### Admin
All of the above plus:
- Manage RFID sticker inventory (add serials, track status)
- User management

## Routes

| URL | Method | Access |
|---|---|---|
| `/` | GET | Public |
| `/auth/login` | GET/POST | Guest |
| `/auth/register` | GET/POST | Guest |
| `/auth/logout` | GET | Authenticated |
| `/applications/new` | GET/POST | Applicant |
| `/applications/track` | GET/POST | Public |
| `/applications/mine` | GET | Applicant |
| `/applications/:id` | GET | Applicant (own) or Staff |
| `/admin/dashboard` | GET | Admin, Assessor, Cashier |
| `/admin/applications` | GET | Admin, Assessor |
| `/admin/applications/:id` | GET | Admin, Assessor |
| `/admin/applications/:id/approve` | POST | Admin, Assessor |
| `/admin/applications/:id/reject` | POST | Admin, Assessor |
| `/admin/rfid` | GET/POST | Admin |
| `/admin/payments` | GET | Admin, Cashier |
| `/admin/payments/:id/verify` | POST | Admin, Cashier |

## Database Schema

| Table | Purpose |
|---|---|
| `users` | Applicants and staff (role: applicant/assessor/cashier/admin) |
| `vehicles` | Motorcycle details linked to a user |
| `applications` | Application with status workflow |
| `documents` | Uploaded DL and OR/CR per application |
| `rfid_stickers` | Sticker inventory with status tracking |
| `payments` | Payment records (online or OTC) |

## Status Workflow

```
draft → submitted → under_review → approved → payment_pending → completed
                                    → rejected
```
