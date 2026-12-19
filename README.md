# Personal Finance Tracker

Personal finance dashboard for visualizing income, budgets, recurring commitments, and spending health. Built as a full-stack starter with a React UI, Express API, and PostgreSQL schema.

## Preview
![Finance Tracker dashboard preview](screenshots/preview.png)

## Screenshots
![Dashboard](screenshots/dashboard1.png)
![Budgets, recurring transactions, income streams and recent activity](screenshots/dashboard2.png)

## Highlights
- Interactive dashboard with live KPIs and charts
- Budgeting, recurring transactions, and income streams
- Savings goals with progress tracking
- Insight cards generated from real data
- Clean API surface ready for auth and multi-user support

## Stack
- Frontend: React + Vite
- Backend: Node.js + Express
- Database: PostgreSQL

## Project Layout
- `client/` React UI
- `server/` Express API, schema, and seed data

## Quick Start
### 1) Backend
1. `cd server`
2. `npm install`
3. Copy `server/.env.example` to `server/.env`
4. Set `DATABASE_URL` in `server/.env`
5. `npm run db:init`
6. `npm run db:seed` (optional)
7. `npm run dev`

### 2) Frontend
1. `cd client`
2. `npm install`
3. `npm run dev`

## Environment
- `DATABASE_URL` example: `postgres://postgres:password@localhost:5432/finance_tracker`
- Optional: `VITE_API_BASE_URL` in `client/.env` if the API is not on `http://localhost:4000`

## API Endpoints
- `GET /api/health`
- `GET /api/transactions`
- `POST /api/transactions`
- `PUT /api/transactions/:id`
- `DELETE /api/transactions/:id`
- `GET /api/budgets?month=YYYY-MM`
- `POST /api/budgets`
- `PUT /api/budgets/:id`
- `DELETE /api/budgets/:id`
- `GET /api/recurring`
- `POST /api/recurring`
- `PUT /api/recurring/:id`
- `DELETE /api/recurring/:id`
- `GET /api/income-streams`
- `POST /api/income-streams`
- `PUT /api/income-streams/:id`
- `DELETE /api/income-streams/:id`
- `GET /api/categories`
- `POST /api/categories`
- `PUT /api/categories/:id`
- `DELETE /api/categories/:id`
- `GET /api/goals`
- `POST /api/goals`
- `PUT /api/goals/:id`
- `DELETE /api/goals/:id`
- `GET /api/insights?month=YYYY-MM`
- `GET /api/months`
- `GET /api/weekly-expenses?month=YYYY-MM`

## Database
- Schema: `server/src/db/schema.sql`
- Seed data: `server/src/db/seed.sql`

## Database Scripts
- `npm run db:init` runs the schema only
- `npm run db:seed` runs schema + seed data (February 2026 is the default month, January 2026 is included for comparison)

## Roadmap
- Category management (CRUD)
- Goal editing and deletion
- Authentication and multi-user support
- Import transactions from CSV
