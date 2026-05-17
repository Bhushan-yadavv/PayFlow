# PayFlow

PayFlow is a full-stack invoice collection workspace for teams that need a clear view of unpaid invoices, customer follow-ups, partial payments, reminder emails, and promised payment dates.

It brings the full collection workflow into one place: see what is overdue, decide who to contact next, send a reminder, record money received, and keep the invoice story updated.

## Live Demo

- Live app: [payflow-demo.onrender.com](https://payflow-demo.onrender.com/collections)
- Frontend: Next.js
- Backend: Express + Prisma

![PayFlow dashboard](docs/screenshots/dashboard.svg)

## Overview

PayFlow is built for small teams and freelancers who need a simple receivables workflow without a heavy accounting tool. It focuses on the daily collection loop: identify unpaid invoices, prioritize follow-ups, email customers, record payments, and track promises.

## Highlights

- Collection-first dashboard with payment left, amount received, overdue count, and next follow-ups
- Follow-up queue that prioritizes open invoices by urgency, overdue days, due date, and remaining balance
- Invoice table with search, status filters, quick actions, and sort controls
- Customer grouping for handling multiple open invoices from the same customer together
- Invoice detail view with payment progress, customer summary, reminder stats, notes, and next step
- Partial payment tracking with live remaining balance
- Payment promise tracking with promised date and customer note
- Email reminder flow with gentle, payment follow-up, and final notice templates
- Invoice activity timeline that records invoice generation, payments, reminders, and pending balance
- Demo seed data for paid, unpaid, overdue, upcoming, partially paid, promised, and reminder-heavy invoices

## Screenshots

Screenshot assets are stored in `docs/screenshots/` so they render directly on GitHub.

### Dashboard

The dashboard gives a fast daily view of money left to collect, money already received, invoices needing follow-up, and the oldest unpaid invoices.

![Dashboard](docs/screenshots/dashboard.svg)

### Follow-Up Queue

The follow-up queue focuses only on invoices that still need attention. Teams can filter by open, late, part-paid, and upcoming invoices.

![Follow-up queue](docs/screenshots/follow-ups.svg)

### Invoice List

The invoice list supports search by customer, invoice number, email, or ID. It also includes status filtering, due-date sorting, balances, and quick actions.

![Invoice list](docs/screenshots/invoices.svg)

### Create Invoice

The create invoice screen captures invoice number, due date, customer details, amount, and internal notes.

![Create invoice](docs/screenshots/create-invoice.svg)

### Invoice Detail

The invoice detail view shows invoice amount, received amount, payment left, progress bar, due status, customer summary, and payment promise panel.

![Invoice detail](docs/screenshots/invoice-detail.svg)

### Reminder Email

The reminder modal lets the user choose between a gentle nudge, payment follow-up, or final note before emailing the customer.

![Reminder email modal](docs/screenshots/reminder-email.svg)

### Invoice Story

Every invoice keeps an activity story, including generated invoice events, payments received, follow-up emails sent, and the remaining payment left.

![Invoice story](docs/screenshots/invoice-story.svg)

### Payment Promise

Users can record a promised payment date and optional note when a customer commits to paying later.

![Payment promise modal](docs/screenshots/payment-promise.svg)

### Grouped Follow-Ups

The follow-up queue can be grouped by customer so teams can handle all open invoices for the same account together.

![Grouped follow-ups](docs/screenshots/grouped-follow-ups.svg)

## Core Features

### Dashboard

- Shows total unpaid balance, total received amount, and count of invoices needing follow-up
- Lists next follow-ups so the user can start with the most important unpaid accounts
- Links directly into the follow-up queue and invoice creation flow

### Follow-Up Workflow

- Filters open invoices by all open, late, part-paid, and upcoming
- Sorts invoices by attention priority, amount, and due date
- Shows overdue days, customer email, due date, reminder count, balance, and suggested next action
- Supports customer grouping for account-based collection work

### Invoice Management

- Creates invoices with invoice number, due date, customer name, customer email, amount, and notes
- Lists invoices in a searchable and filterable table
- Supports paid, pending, overdue, and partially paid invoice states
- Allows quick reminder, mark-paid, and detail navigation actions

### Payment Tracking

- Records partial payments without closing the invoice
- Marks invoices as paid in one click
- Displays invoice amount, received amount, payment left, and payment progress
- Keeps payment events in the invoice story

### Reminder and Promise Tracking

- Sends customer reminders through Brevo when credentials are configured
- Logs reminders locally when email credentials are missing, which keeps development safe
- Tracks reminder history and last reminder date
- Records promised payment dates and notes

## Tech Stack

- Frontend: Next.js 14, React 18, Tailwind CSS, lucide-react
- Backend: Node.js, Express, Prisma
- Database: PostgreSQL
- Email: Brevo SMTP API

## Upload Notes

For the README preview to show correctly on GitHub, upload both:

- `README.md`
- `docs/screenshots/`

## Project Structure

```txt
.
├── backend
│   ├── prisma
│   │   ├── schema.prisma
│   │   └── seed.js
│   └── src
│       ├── controllers
│       ├── routes
│       ├── services
│       └── utils
└── frontend
    ├── app
    ├── components
    ├── hooks
    ├── services
    └── utils
```

## Requirements

- Node.js 18 or newer
- npm
- PostgreSQL database
- Brevo account and API key, only for sending real reminder emails

## Environment Variables

Create `backend/.env`:

```env
APP_NAME="PayFlow"
APP_URL="http://localhost:3000"
PORT=8000
CORS_ORIGIN="http://localhost:3000"

DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?schema=public"

BREVO_API_KEY=""
SENDER_EMAIL=""
```

Create `frontend/.env`:

```env
NEXT_PUBLIC_APP_NAME="PayFlow"
NEXT_PUBLIC_APP_DESCRIPTION="Simple invoice follow-up workspace"
NEXT_PUBLIC_API_URL="http://localhost:8000"
```

## Local Development

Install backend dependencies:

```bash
cd backend
npm install
```

Install frontend dependencies:

```bash
cd frontend
npm install
```

Prepare the database:

```bash
cd backend
npm run db:generate
npm run db:push
npm run db:seed
```

Start the API:

```bash
cd backend
npm run dev
```

Start the frontend in another terminal:

```bash
cd frontend
npm run dev
```

Open:

```txt
http://localhost:3000
```

The API runs at:

```txt
http://localhost:8000/api
```

## Demo Data

The seed script creates 10 demo invoices with realistic collection states:

- fully paid invoices
- unpaid invoices
- partially paid invoices
- overdue invoices
- upcoming invoices
- invoices with reminder history
- invoices with payment promises
- invoices with activity timeline entries

Run the seed again any time:

```bash
cd backend
npm run db:seed
```

## Email Reminders

PayFlow sends reminder emails through Brevo when `BREVO_API_KEY` and `SENDER_EMAIL` are configured in `backend/.env`.

When either value is missing, the backend still creates the reminder record and message preview, but skips the real email send. This makes local testing safe.

Supported templates:

- `friendly`
- `overdue`
- `final`

## API Reference

```txt
GET     /api/health
GET     /api/dashboard

GET     /api/invoices
POST    /api/invoices
GET     /api/invoices/:id
PATCH   /api/invoices/:id
DELETE  /api/invoices/:id

PATCH   /api/invoices/:id/mark-paid
POST    /api/invoices/:id/partial-payment

GET     /api/invoices/:id/reminders
POST    /api/invoices/:id/reminders

GET     /api/invoices/:id/activities

GET     /api/invoices/:id/promises
POST    /api/invoices/:id/promises
PATCH   /api/invoices/:id/promises/:promiseId
```

Useful invoice query params:

```txt
search=DEMO-1001
status=overdue
status=paid
status=pending
status=partially_paid
unpaid=true
sort=due_date_asc
sort=due_date_desc
sort=amount_desc
sort=most_overdue
```

## Scripts

Backend:

```bash
npm run dev          # start Express with nodemon
npm start            # start Express with Node
npm run db:generate  # generate Prisma client
npm run db:push      # push Prisma schema to the database
npm run db:migrate   # create and run a Prisma migration
npm run db:seed      # load demo invoices
npm run db:studio    # open Prisma Studio
```

Frontend:

```bash
npm run dev          # start Next.js development server
npm run build        # create production build
npm start            # start production server
```

## Deployment

Deploy `backend/` as a Node.js service and `frontend/` as a Next.js app.

Backend checklist:

- Set `DATABASE_URL`
- Set `CORS_ORIGIN` to the deployed frontend URL
- Set `APP_URL` to the deployed frontend URL
- Set `BREVO_API_KEY` and `SENDER_EMAIL` if real reminder emails should send
- Run `npm run db:generate`
- Run `npm run db:push` or your migration workflow
- Start with `npm start`

Frontend checklist:

- Set `NEXT_PUBLIC_API_URL` to the deployed backend origin, without `/api`
- Run `npm run build`
- Start with `npm start`

Example:

```env
NEXT_PUBLIC_API_URL="https://payflow-api.example.com"
```
