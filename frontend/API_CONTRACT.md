# Backend API Contract (Required for Frontend Integration)

All frontend API calls go through `src/services/api-client.ts` using:

- Base URL: `NEXT_PUBLIC_API_BASE_URL` (default: `http://localhost:4000/api/v1`)
- Auth mode: `credentials: "include"` (HTTP-only session cookies recommended)
- Toggle mock mode: `NEXT_PUBLIC_USE_MOCK_DATA=false`

## Standard Response Envelope

```ts
// Success response
{ "success": true, "data": T, "message"?: string }

// Paginated response (inside `data`)
{
  "items": T[],
  "meta": { "page": 1, "pageSize": 10, "totalItems": 124, "totalPages": 13 }
}

// Error response (non-2xx)
{ "status": 400, "message": "Validation failed", "code"?: "INVALID_INPUT", "details"?: { "sku": ["Already exists"] } }
```

## Authentication Endpoints (`src/services/auth.service.ts`)

| Method | Path | Request Body | Response `data` |
| --- | --- | --- | --- |
| `POST` | `/auth/login` | `{ email, password, rememberMe? }` | `{ user: UserProfile, expiresAt: string }` |
| `POST` | `/auth/register` | `{ fullName, organizationName, email, password }` | `{ message: string }` |
| `POST` | `/auth/logout` | — | `204 No Content` |
| `POST` | `/auth/forgot-password` | `{ email }` | `{ message: string }` |
| `POST` | `/auth/reset-password` | `{ token, password, confirmPassword }` | `{ message: string }` |
| `POST` | `/auth/accept-invite` | `{ token, fullName, password }` | `{ message: string }` |
| `GET` | `/auth/me` | — | `UserProfile` |

## Setup & Catalog (`src/services/products.service.ts`)

| Method | Path | Notes |
| --- | --- | --- |
| `GET` | `/products` | Query: `page`, `pageSize`, `search`, `status`, `sortBy`, `sortOrder` |
| `GET` | `/products/low-stock` | Returns `Product[]` |
| `POST` | `/products` | Body: `CreateProductPayload` |
| `GET` / `POST` | `/categories` | Category list / create |
| `GET` / `POST` | `/warehouses` | Warehouse list / create |
| `GET` / `POST` | `/suppliers` | Supplier list / create |
| `GET` / `POST` | `/customers` | Customer list / create |

## Purchasing & Inventory (`src/services/inventory.service.ts`, `sales.service.ts`)

| Method | Path | Notes |
| --- | --- | --- |
| `GET` / `POST` | `/purchasing/purchase-orders` | PO list / create |
| `GET` / `POST` | `/purchasing/goods-receipts` | GRN list / create (posts to ledger) |
| `GET` / `POST` | `/purchasing/supplier-bills` | Vendor bills list / create |
| `GET` | `/inventory` | Stock levels by warehouse/bin |
| `GET` | `/inventory/ledger` | Immutable movement audit trail |
| `GET` / `POST` | `/inventory/transfers` | Inter-warehouse transfers |
| `GET` / `POST` | `/inventory/stock-counts` | Cycle/full stock counts |
| `GET` / `POST` | `/inventory/adjustments` | Damage/shrinkage/audit adjustments |

## Sales, Billing & Operations (`src/services/sales.service.ts`, `reports.service.ts`)

| Method | Path | Notes |
| --- | --- | --- |
| `GET` / `POST` | `/sales/orders` | Customer orders list / create (reserves stock) |
| `GET` | `/products?search=<barcode>` | Barcode scanner lookup |
| `GET` / `POST` | `/billing/invoices` | GST invoices (tax calculation server-side) |
| `GET` / `POST` | `/billing/payments` | Customer payment recording |
| `GET` / `POST` | `/billing/credit-notes` | Credit notes linked to invoices/returns |
| `GET` / `POST` | `/returns` | RMA & disposition |
| `GET` | `/reports/dashboard` | Returns `DashboardReportData` |
| `GET` | `/reports/activity` | Returns `ActivityItem[]` |
| `GET` / `POST` | `/automation/rules` | Alert/automation rules |
| `GET` / `PATCH` | `/settings/organization` | Org profile & GSTIN settings |

## Platform Admin

| Method | Path |
| --- | --- |
| `GET` | `/admin/overview` |
| `GET` | `/admin/organizations` |
| `GET` | `/admin/plans` |
| `GET` | `/admin/subscriptions` |
| `GET` | `/admin/tickets` |
| `GET` / `PATCH` | `/admin/feature-flags` |
| `GET` | `/admin/logs` |
