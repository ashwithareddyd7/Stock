# Inventory SaaS — Frontend

Frontend application for the Inventory Management SaaS platform, built with **Next.js (App Router)**, **TypeScript (strict mode)**, **Tailwind CSS**, **Radix UI**, **Recharts**, **React Hook Form**, and **Zod**.

## Scope & Responsibilities

This repository folder (`frontend/`) contains **UI, routing, forms, charts, tables, responsive layouts, and frontend API integration adapters only**.

The backend developer owns PostgreSQL, Prisma ORM, RLS, authentication backend, session management, GST calculations, inventory ledger logic, Razorpay webhooks, and background jobs.

## Getting Started

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Environment Variables

| Variable | Default | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_API_BASE_URL` | `http://localhost:4000/api/v1` | Base URL for the backend REST API |
| `NEXT_PUBLIC_USE_MOCK_DATA` | `true` | Uses local mock datasets (`src/mock-data/`) while backend endpoints are in progress |
| `NEXT_PUBLIC_APP_NAME` | `StockLedger Pro` | Brand name shown in navigation and page titles |

## Scripts

- `npm run dev` — Start development server (Turbopack)
- `npm run build` — Build production bundle
- `npm run start` — Serve production build
- `npm run typecheck` — Run strict TypeScript type checking (`tsc --noEmit`)
- `npm run lint` — Run ESLint checks

## Folder Structure

- `public/` — Static assets (`images/`, `icons/`, `logo/`)
- `src/app/(auth)/` — Authentication pages (`login`, `register`, `forgot-password`, `reset-password`, `accept-invite`)
- `src/app/(app)/` — Main SaaS application modules (Dashboard, Setup, Purchasing, Inventory, Sales, Billing, Returns, Reports, Automation, Settings)
- `src/app/(admin)/admin/` — Platform Admin console
- `src/components/` — Reusable UI primitives (`ui/`), layout shell (`layout/`), dashboard widgets (`dashboard/`), forms, tables, barcode scanner, and charts
- `src/hooks/` — Reusable React hooks (`use-mobile`, `use-debounce`)
- `src/lib/` — Utilities, constants, navigation config, and formatters
- `src/services/` — Typed API client and domain service adapters
- `src/types/` — Shared TypeScript interfaces for API requests and responses
- `src/mock-data/` — Isolated realistic sample data for UI preview mode
