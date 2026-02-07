# MediCare - Advanced Healthcare Solutions

MediCare is a lightweight full‑stack clinic management app (Node.js + Express backend, vanilla JS + Tailwind frontend) that supports authentication and core clinic workflows: Patients, Appointments, Prescriptions, and Billing (Invoices), with basic analytics and CSV export.

## What’s Implemented

- Authentication
  - Register / Login with JWT
  - Authenticated session stored in browser `localStorage`
- Patients
  - Create, list, search, edit, delete
- Appointments
  - Create, list, filter by status, edit, update status, delete
- Prescriptions
  - Create, list, filter by status, edit, update status, delete
- Billing (Invoices)
  - Create, list, filter by status, edit, update status, delete
  - Line items + automatic total calculation
- Analytics
  - Summary stats for dashboard cards (patients, upcoming appointments, active prescriptions, unpaid invoices)
- CSV Export (from Dashboard)
  - Export Patients, Appointments, Prescriptions, Invoices to `.csv`
- UI/UX
  - Tabbed dashboard with modal-based CRUD
  - Toast notifications for success/error events

## Tech Stack

- Backend: Node.js, Express, Helmet, JWT (`jsonwebtoken`), password hashing (`bcryptjs`)
- Frontend: HTML + Tailwind (CDN), vanilla JavaScript modules
- Persistence: JSON file storage on disk

## Project Structure

- `server/index.js` — Express server, API route mounting, static file hosting
- `server/routes/*` — API routes
  - `auth.js`, `patients.js`, `appointments.js`, `prescriptions.js`, `invoices.js`, `analytics.js`, `public.js`
- `server/lib/*` — auth helpers, db persistence, validators
- `server/data/db.json` — JSON database file
- `public/*` — frontend pages
- `public/assets/js/*` — frontend JS modules (`api.js`, `auth.js`, `dashboard.js`, `landing.js`)

## Setup

### 1) Install dependencies

```bash
npm install
```

### 2) Run the app

Production-like:

```bash
npm run start
```

Dev mode (auto-restart):

```bash
npm run dev
```

Then open:

- Landing: `http://localhost:3000/`
- Dashboard: `http://localhost:3000/dashboard.html`

## Scripts

- `npm run start` — start the server
- `npm run dev` — start with nodemon
- `npm run lint` — syntax-check backend + frontend JS via `node --check`

## How Auth Works (Quick)

- The backend returns a JWT after register/login.
- The frontend stores it in `localStorage` under `medicare_token`.
- `public/assets/js/api.js` attaches the token as `Authorization: Bearer <token>` automatically on API requests.

## API Overview

All private endpoints require `Authorization: Bearer <token>`.

### Auth

- `POST /api/auth/register` — create account, returns `{ token }`
- `POST /api/auth/login` — login, returns `{ token }`
- `GET /api/auth/me` — get current user

### Patients

- `GET /api/patients`
- `POST /api/patients`
- `PATCH /api/patients/:id`
- `DELETE /api/patients/:id`

### Appointments

- `GET /api/appointments`
- `POST /api/appointments`
- `PATCH /api/appointments/:id`
- `DELETE /api/appointments/:id`

### Prescriptions

- `GET /api/prescriptions`
- `POST /api/prescriptions`
- `PATCH /api/prescriptions/:id`
- `DELETE /api/prescriptions/:id`

### Invoices

- `GET /api/invoices`
- `POST /api/invoices`
- `PATCH /api/invoices/:id`
- `DELETE /api/invoices/:id`

### Analytics

- `GET /api/analytics/summary`

## Example Requests (Node 18+ / PowerShell)

Register:

```powershell
$reg = Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/auth/register -ContentType "application/json" -Body (@{ name="Demo"; email=("demo"+[int](Get-Random)+ "@example.com"); password="Passw0rd!" } | ConvertTo-Json)
$token = $reg.token
```

Create a patient:

```powershell
Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/patients -Headers @{ Authorization="Bearer $token" } -ContentType "application/json" -Body (@{ name="Jane Doe"; phone="555-0001"; email="jane@example.com" } | ConvertTo-Json)
```

Create an invoice:

```powershell
Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/invoices -Headers @{ Authorization="Bearer $token" } -ContentType "application/json" -Body (@{
  patientId="PATIENT_ID_HERE"
  status="draft"
  items=@(@{ description="Consultation"; qty=1; unitPrice=75 })
} | ConvertTo-Json -Depth 5)
```

## Data Persistence

Data is stored locally in `server/data/db.json`.

- This is intentional for a demo/simple deployment.
- Each record is tied to the authenticated user (`userId`), so users only see their own data.

## Notes / Known Limitations

- This is a demo-style app and not production-hardened (no database migrations, no RBAC/roles, no audit trails, no encryption-at-rest).
- Currency formatting defaults to USD in the dashboard.

