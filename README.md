# BrainPay Frontend

> Production-ready React dashboard for the BrainPay Collection Service.

## Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 18 + TypeScript (strict) |
| Build | Vite 6 |
| Routing | React Router v6 |
| Server state | TanStack Query v5 |
| Client state | Zustand (persisted to localStorage) |
| Forms | React Hook Form + Zod v4 |
| Styling | Tailwind CSS v3 |
| Charts | Recharts |
| Icons | Lucide React |
| HTTP | Axios (interceptors for API key + correlation ID) |

---

## Features

| Page | Route | Description |
|------|-------|-------------|
| Dashboard | `/` | Stats cards, status pie chart, recent payments |
| Payments List | `/payments` | Filterable, searchable, paginated table |
| Payment Detail | `/payments/:id` | Full info + Audit Trail + Gateway Attempts tabs |
| Create Payment | `/payments/new` | Validated form with idempotency key management |
| Health Monitor | `/health` | Live DB / Redis / RabbitMQ status, auto-refresh 30s |
| Settings | `/settings` | API key + backend URL configuration |

---

## Project Structure

```
src/
├── api/              # Typed Axios functions (payments.api.ts, health.api.ts, client.ts)
├── components/
│   ├── ui/           # Button, Badge, Card, Input, Select, Spinner
│   ├── layout/       # AppLayout, Sidebar, Header
│   └── shared/       # PaymentStatusBadge, AmountDisplay, EmptyState, Skeleton, ErrorBoundary
├── features/
│   ├── dashboard/    # Dashboard page (stats + chart + recent list)
│   ├── payments/     # PaymentList, PaymentDetail, CreatePayment pages
│   ├── health/       # Health monitor page
│   └── settings/     # API key + URL settings
├── hooks/            # useToast (provider + consumer), useDebounce
├── router/           # createBrowserRouter definition
├── stores/           # Zustand config store (API key + base URL)
├── types/            # payment.types.ts, health.types.ts
└── utils/            # cn, currency, date, status helpers
```

---

## Getting Started

### 1. Prerequisites

- Node.js 20+
- BrainPay backend running (`npm run start:dev` inside `../BrainPay`)

### 2. Install & configure

```bash
cd BrainPay-Frontend
npm install

cp .env.example .env.local
# Set in .env.local:
#   VITE_API_BASE_URL=http://localhost:3000
#   VITE_DEFAULT_API_KEY=bp_test_key_amai_001
```

### 3. Run

```bash
npm run dev        # Dev server → http://localhost:5173
npm run build      # Production build → dist/
npm run preview    # Preview production build locally
```

### 4. First-time API key setup

Open **Settings** (`/settings`), enter your `x-api-key` and backend URL.
The key is persisted in `localStorage` and injected as `x-api-key` on every request by the Axios interceptor.

---

## Backend API Endpoints Used

| Method | Path | Used by |
|--------|------|---------|
| `GET` | `/v1/payments` | Payment list (filters + pagination) |
| `GET` | `/v1/payments/stats` | Dashboard statistics |
| `GET` | `/v1/payments/:id` | Payment detail page |
| `GET` | `/v1/payments/:id/audit` | Audit trail tab |
| `GET` | `/v1/payments/:id/attempts` | Gateway attempts tab |
| `POST` | `/v1/payments` | Create payment form |
| `GET` | `/v1/health` | Health monitor page |

---

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_API_BASE_URL` | `http://localhost:3000` | BrainPay backend base URL |
| `VITE_DEFAULT_API_KEY` | _(empty)_ | Pre-filled API key (overridable in Settings) |

---

## Key Design Decisions

| Decision | Reason |
|----------|--------|
| **TanStack Query** over raw `useEffect` | Caching, background refetch, deduplication, error states |
| **Zustand + `persist`** for API key | Survives page refresh without a backend session |
| **`valueAsNumber: true`** on amount field | Lets Zod use `z.number()` (concrete type) — `z.coerce.number()` has input type `unknown` which breaks react-hook-form generics in strict mode |
| **Plain `<Link>`** instead of Button `asChild` | Avoids Radix-style slot complexity; keeps Button props surface minimal |
| **Correlation ID on every request** | Axios interceptor injects `web-{ts}-{random}` so every API call is traceable end-to-end in backend logs |
| **30s auto-refresh** on Dashboard + Health | Keeps operational data live without websocket complexity |
# Brainpay-Frontend
