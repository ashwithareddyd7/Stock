# Backend API Contract (Required for Frontend Integration)

All frontend API calls go through `src/services/api-client.ts` using:

- Base URL: `NEXT_PUBLIC_API_BASE_URL` (default aligned to `http://localhost:3000/api/v1` — confirm exact port with backend developer)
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

## Product Module Review Questions & Dependencies (Confirm With Backend Developer)

9. **Backend Port Confirmation**: Confirm whether the local REST API listens on `http://localhost:3000/api/v1` or `http://localhost:4000/api/v1` (avoiding collision with Next.js dev server port if both use `3000`).
10. **Product Summary Endpoint**: Does the backend expose `GET /products/summary` returning `{ total, active, lowStock, outOfStock, archived }`? Without it, the frontend computes summary counts via paginated `GET /products` requests (capped at 20 pages × 100 rows).
11. **Initial Stock & Warehouse Assignment**: Should `POST /products` stay catalog-only (with initial stock recorded via `POST /purchasing/goods-receipts` or `POST /inventory/adjustments`), or will product creation accept optional opening stock and `warehouseId`?
12. **Supplier Association**: Should `CreateProductPayload` / `UpdateProductPayload` include an optional `supplierId` field, and should `Product` return `supplierId` + `supplierName`?
13. **Archived Filtering & Delete Semantics**: Confirm whether `GET /products` excludes `archived` rows by default when `status` is omitted/`all`, whether `DELETE /products/:id` returns `204 No Content`, and whether products with stock or transaction history return `409 Conflict` with a structured error payload.
14. **Category Deletion Conflicts**: Confirm whether `DELETE /categories/:id` returns `409 Conflict` when one or more products reference the category.
15. **Bulk CSV Import Endpoint**: Confirm whether the backend will provide `POST /products/import` (multipart/form-data or JSON array of validated rows) and its row-level error report format. Until confirmed, the frontend parses and validates CSV files client-side only in live API mode.
16. **Low-Stock Calculation & `/products/low-stock`**: Confirm the backend formula for low-stock status (e.g., `available <= reorderLevel` vs `onHand <= reorderLevel`) and whether `/products/low-stock` returns the exact same `Product[]` shape as `/products`.
17. **Product Image Field**: Confirm the field name (`imageUrl`) and whether the backend handles image upload/storage or expects an external URL.
18. **Optional Barcode & HSN Code**: Confirm whether `barcode` and `hsnCode` are nullable (`string | null`) in responses and whether uniqueness checks ignore `null`/empty barcodes.
19. **Numeric Serialization**: Confirm whether `costPrice`, `sellingPrice`, and `gstRate` are serialized as JSON numbers (INR decimals) or strings/paise integers.
20. **Category Representation**: Confirm whether `Product` returns `{ categoryId, categoryName }` or `{ categoryId, category: string }` (or nested `{ category: { id, name } }`).
