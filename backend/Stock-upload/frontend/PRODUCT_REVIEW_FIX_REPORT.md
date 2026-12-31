# StockPulse — Product Module Review Fix Report

Date: 2026-12-27  
Scope: `frontend/` only (no backend, Prisma, or database files modified)

---

## Status Summary (All 31 Review Points)

| # | Area | Issue / Requirement | Status | File(s) & Notes |
| --- | --- | --- | --- | --- |
| 1 | Product Page | Remove hardcoded `categoryId: "default"`; load categories from API and allow only active categories for new products | **FIXED** | `src/app/(app)/setup/products/page.tsx`, `src/services/products.service.ts` — loads via `productsService.listCategories()`, filters dropdown to `status === "active"`, and validates active category in mock `create()`. |
| 2 | Product Page | Separate Cost Price and Selling Price fields; never copy selling price into cost price | **FIXED** | `src/app/(app)/setup/products/page.tsx` — added dedicated `costPrice` and `sellingPrice` inputs with independent Zod validation. |
| 3 | Product Page | Warehouse handling & initial stock without inventing a warehouse assignment API | **BACKEND DEPENDENCY** | `src/app/(app)/setup/products/page.tsx`, `API_CONTRACT.md` (#11) — kept `POST /products` catalog-only; dialog explicitly notes initial stock is handled via goods receipts or adjustments. |
| 4 | Product Page | Summary cards must reflect full catalog, not just current 6 displayed rows | **FIXED** | `src/services/products.service.ts` (`getSummary()`), `src/app/(app)/setup/products/page.tsx` — uses full catalog counts in mock mode and paginated `GET /products` aggregation in live mode. Added `GET /products/summary` question in `API_CONTRACT.md` (#10). |
| 5 | Product Page | Consistent status filters including `archived` | **FIXED** | `src/services/products.service.ts`, `src/app/(app)/setup/products/page.tsx` — default/all excludes archived products; filter dropdown includes `Archived ({count})`; badge renders `archived` cleanly. Backend confirmation noted in `API_CONTRACT.md` (#13). |
| 6 | Product Page | Implement View, Edit, and Delete actions with confirmation and conflict errors (no fake success) | **FIXED** | `src/app/(app)/setup/products/page.tsx`, `src/services/products.service.ts` — wired View detail modal, Edit modal (pre-filled, calls `update()`), Delete confirmation modal (calls `remove()`, displays `409` errors, offers Archive alternative). |
| 7 | Product Page | Actual CSV import with file picker, validation, and row errors; no fake API upload | **FIXED** (client parsing) / **BACKEND DEPENDENCY** (server endpoint) | `src/lib/export.ts` (`parseProductsCsv`), `src/app/(app)/setup/products/page.tsx` — parses & validates `.csv` files locally with row-level errors. In mock mode imports valid rows into mock store; in live mode explains `POST /products/import` is pending backend confirmation (`API_CONTRACT.md` #15). |
| 8 | Product Page | Actual CSV export downloading full filtered dataset (not just current page) | **FIXED** | `src/services/products.service.ts` (`listAllFiltered`), `src/lib/export.ts` (`formatCsv`/`downloadCsv`), `src/app/(app)/setup/products/page.tsx` — downloads escaped `.csv` for full filtered dataset (capped at 20×100 rows in live mode). |
| 9 | Product Page | Handle optional/missing barcodes consistently; display `—` when absent | **FIXED** | `src/types/product.ts` (`barcode?: string \| null`), `src/app/(app)/setup/products/page.tsx`, `src/components/barcode/barcode-scanner-panel.tsx`. |
| 10 | Product Page | Do not default selling price to `0` when positive value is required | **FIXED** | `src/app/(app)/setup/products/page.tsx` — both `costPrice` and `sellingPrice` default to `""` with strict Zod validation. |
| 11 | Product Page | Add optional HSN code field to Add/Edit Product forms | **FIXED** | `src/types/product.ts`, `src/app/(app)/setup/products/page.tsx` — added optional `hsnCode` field to form, Zod schema, and View dialog. |
| 12 | Product Page | Remove static product images assigned by row index; use `imageUrl` or neutral placeholder | **FIXED** | `src/types/product.ts` (`imageUrl?: string \| null`), `src/app/(app)/setup/products/page.tsx` (`ProductThumbnail`). |
| 13 | Product Page | Consistent category representation (`categoryId` / `category`) | **BACKEND DEPENDENCY** | `src/types/product.ts`, `API_CONTRACT.md` (#20) — added optional `categoryId` while retaining `category: string` for existing display compatibility pending backend confirmation. |
| 14 | Product Page | Separate warehouse-specific inventory balances from catalog Product model | **BACKEND DEPENDENCY** | `API_CONTRACT.md` (#11, #16) — existing fields retained to avoid breaking dashboard/product views; backend confirmation required before splitting models. |
| 15 | Product Page | Supplier association (`supplierId`) on Product create/edit | **BACKEND DEPENDENCY** | `src/types/product.ts` (optional `supplierId?` added), `API_CONTRACT.md` (#12) — no `supplierId` sent in create/update payload until backend contract confirms support. |
| 16 | Product Page | Display category `productCount` from backend values; do not mutate counts in frontend | **ALREADY CORRECT** | `src/app/(app)/setup/categories/page.tsx`, `src/services/products.service.ts` — `create`/`remove` do not manually increment/decrement `category.productCount`. |
| 17 | Product Service | Fix mock `getById()` so invalid ID throws 404 (never returns `MOCK_PRODUCTS[0]`) | **FIXED** | `src/services/products.service.ts` — throws `ApiClientError({ status: 404, code: "PRODUCT_NOT_FOUND" })`; empty ID throws `400`. |
| 18 | Product Service | Validate pagination inputs (`page`, `pageSize` positive integers with sensible cap) | **FIXED** | `src/services/products.service.ts` (`normalizePagination`) — floors decimals, defaults invalid values to `1` / `10`, caps `pageSize` at `100`. |
| 19 | Product Service | Safe barcode lookup for null/undefined/empty values | **FIXED** | `src/services/products.service.ts` (`lookupByCode`, `normalizeBarcode`). |
| 20 | Product Service | Deletion behavior: handle `204` response, block conflicts (`409`), support archive | **FIXED** | `src/services/products.service.ts` (`remove`, `update`), `src/services/api-client.ts` (already returns `undefined` on `204`), `src/app/(app)/setup/products/page.tsx`. |
| 21 | Product Service | Handle category deletion conflicts (`409`) | **FIXED** | `src/services/products.service.ts` (`removeCategory`) — blocks deleting categories with `productCount > 0` or referenced by products in mock mode. |
| 22 | Product Service | Consistent mock mode for all product & category CRUD operations | **FIXED** | `src/services/products.service.ts` — in-memory mock stores handle `list`, `getById`, `lookupByCode`, `listLowStock`, `create`, `update`, `remove`, `listCategories`, `createCategory`, `updateCategory`, `removeCategory`. |
| 23 | Product Service | Verify `/products/low-stock` response and Product type consistency | **BACKEND DEPENDENCY** | `src/services/products.service.ts`, `API_CONTRACT.md` (#16) — contract confirmation needed on backend low-stock formula and response shape. |
| 24 | Product Service | Case-insensitive search across name, SKU, and optional barcode | **FIXED** | `src/services/products.service.ts` (`filterMockProducts`) — safely normalizes null/undefined barcodes. |
| 25 | Environment | Align `NEXT_PUBLIC_API_BASE_URL` port (`4000` → `3000`) and document env var | **FIXED** | `.env.example`, `.env.local`, `src/lib/constants.ts`, `API_CONTRACT.md`, `README.md`. Backend port confirmation still tracked in `API_CONTRACT.md` (#9). |
| 26 | Environment | Keep `NEXT_PUBLIC_USE_MOCK_DATA` configurable, document `false` for backend integration, never silently fall back | **FIXED** | `.env.example` sets `NEXT_PUBLIC_USE_MOCK_DATA=false`; live API mode propagates errors without mock fallback. (`.env.local` retains `true` for standalone frontend preview.) |
| 27 | Branding | Consistent `StockPulse` app name across constants, metadata, env, README, logo | **FIXED** | `.env.example`, `.env.local`, `README.md`, `public/logo/logo.svg`, `src/lib/constants.ts`, `src/app/layout.tsx`. |
| 28 | API Contract | Confirm UUID string format for Product IDs | **BACKEND DEPENDENCY** | `API_CONTRACT.md` (#5) — frontend uses `string` IDs pending backend confirmation. |
| 29 | API Contract | Numeric handling for prices/costs/GST without floating-point rounding drift | **FIXED** (rounding) / **BACKEND DEPENDENCY** (format) | `src/services/products.service.ts` & `src/app/(app)/setup/products/page.tsx` round prices to 2 decimals (`Math.round(v * 100) / 100`). Serialization format (INR decimal vs paise/string) pending in `API_CONTRACT.md` (#19). |
| 30 | Validation | Required fields, SKU/name lengths, positive selling price, GST 0–28%, integer reorder level | **FIXED** | `src/app/(app)/setup/products/page.tsx` (`productFormSchema`), `src/lib/export.ts` (`parseProductsCsv`). |
| 31 | Error Handling | Useful messages for duplicate SKU/barcode, invalid category, missing product, delete conflicts | **FIXED** | `src/services/products.service.ts` (`getProductErrorMessage`) — formats `ApiClientError` `details`, `409`, `404`, and fallback messages cleanly. |

---

## Verification Results

- **`npm run typecheck`** (`tsc --noEmit`): **PASS** (0 errors)
- **`npm run lint`** (`next lint`): **PASS** (`No ESLint warnings or errors`)
- **`npm run build`** (`next build`): **PASS** (39/39 routes compiled and prerendered)
- **Unit tests** (`tests/product-module.test.mjs`, Node v26 `node --test` against transpiled `src/` modules): **PASS** (`12 passed, 0 failed` in 104.9ms)
  - Covers pagination normalization, invalid/empty product IDs (`404`/`400`), empty/null barcode lookup & search, separate `costPrice`/`sellingPrice`, duplicate SKU (`409`), inactive category (`400`), delete conflict with stock (`409`), zero-stock delete, category in-use delete conflict (`409`), full-catalog `getSummary()`, CSV import parsing/validation, and CSV export escaping.
- **Note**: Real backend integration testing was **not performed** because the backend server is not running in this environment.

---

## Exact Questions for Backend Teammate (Before Live Integration)

1. Confirm local API port (`http://localhost:3000/api/v1` vs `4000/api/v1`) and ensure no port collision with Next.js dev server.
2. Confirm whether `GET /products/summary` exists returning `{ total, active, lowStock, outOfStock, archived }`.
3. Confirm whether `POST /products` stays catalog-only (opening stock via GRN/adjustment) or accepts opening stock + `warehouseId`.
4. Confirm whether `Product` and `Create/UpdateProductPayload` should include `supplierId`.
5. Confirm whether `GET /products` hides `archived` products by default when `status` is omitted/`all`.
6. Confirm `DELETE /products/:id` returns `204 No Content` and `409 Conflict` when stock/history blocks deletion.
7. Confirm `DELETE /categories/:id` returns `409 Conflict` when products reference the category.
8. Confirm whether `POST /products/import` will be implemented and its payload/error report shape.
9. Confirm `/products/low-stock` calculation formula and response shape (`Product[]`).
10. Confirm `imageUrl`, nullable `barcode`/`hsnCode`, UUID `id`, numeric serialization (decimal vs paise), and category response shape (`categoryId` + `category` vs nested object).
