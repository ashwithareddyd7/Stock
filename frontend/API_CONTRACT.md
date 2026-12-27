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

## Notifications, Exports & Team Invites

| Method | Path | Notes |
| --- | --- | --- |
| `GET` | `/notifications` | Returns unread/recent notifications for header bell |
| `PATCH` | `/notifications/:id/read` | Marks notification as read |
| `GET` | `/reports/export` | Query: `type=valuation\|low-stock\|sales\|gst\|ledger` (server CSV export) |
| `GET` | `/organizations` | Organizations list for org switcher |
| `POST` | `/organizations/switch` | Switches active tenant context |
| `GET` / `POST` | `/settings/organization/invites` | Team member invite management (feeds `/accept-invite`) |

## Workflow Transitions & Detail Endpoints

| Method | Path | Notes |
| --- | --- | --- |
| `GET` / `PATCH` / `DELETE` | `/products/:id` | Single product detail, edit, archive |
| `GET` | `/products/lookup` | Query: `code=<barcode\|sku>` for barcode scanner |
| `PATCH` / `DELETE` | `/categories/:id`, `/warehouses/:id`, `/suppliers/:id`, `/customers/:id` | Master record edit/deactivate |
| `POST` | `/purchasing/purchase-orders/:id/send` | Transitions PO `draft -> sent` |
| `POST` | `/inventory/transfers/:id/dispatch` & `/receive` | In-transit transfer lifecycle |
| `POST` | `/inventory/stock-counts/:id/complete` | Finalizes count and surfaces variances |
| `POST` | `/inventory/adjustments/:id/approve` & `/reject` | Adjustment approval workflow |
| `POST` | `/sales/orders/:id/confirm`, `/dispatch`, `/cancel` | Order fulfillment state transitions |
| `POST` | `/billing/invoices/:id/cancel` | Void invoice (if permitted) |
| `POST` | `/returns/:id/complete` | Completes inspection and restocks inventory |
| `PATCH` / `DELETE` | `/automation/rules/:id` | Toggle/edit/delete automation rule |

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

## Unresolved API Contract Questions (Confirm With Backend Developer)

1. **Authentication & Session Strategy**: Will the backend use HTTP-only cookies (current `credentials: "include"` assumption) or Bearer JWT tokens? If cookies, confirm `SameSite`, `Secure`, CORS origins, and whether a CSRF token header is required on mutating requests.
2. **Active Organization Context**: When switching organizations via `/organizations/switch`, does the backend persist the active org in the session/cookie, or expect an `X-Organization-Id` header on every request?
3. **Pagination Envelope**: Confirm whether list endpoints other than `/products` return plain arrays (`T[]`) or `{ items: T[], meta: PaginationMeta }`.
4. **Error Payload Shape**: Confirm exact field names for validation errors (`details: Record<string, string[]>`) and domain error codes (`code`).
5. **Identifier Format**: Confirm whether entity IDs (`id`) are UUID strings or numeric IDs serialized as strings.
6. **CSV Export Auth**: Confirm whether `GET /reports/export?type=...` works via browser download with cookies or requires a `fetch` blob download with Authorization headers.
7. **Money & GST Precision**: Confirm whether currency values are returned as integer paise/cents or decimal INR numbers, and whether CGST/SGST/IGST breakdown fields are required on `/billing/invoices`.
8. **Mutation Payloads**: Finalize exact request schemas for GRNs, purchase orders, sales orders, stock transfers, stock counts, adjustments, payments, credit notes, and returns before replacing `<PendingApiActionButton />` dialogs with full forms.
