# Testing Documentation

> **Project:** Smart Grocery List & Inventory Manager  
> **Author:** Akash Das  
> **Last Updated:** 2026-12-09  
> **Status:** Phase 11 – Task 2 Implemented

---

## 1. Test Architecture

The project uses Node.js's built-in test runner (`node:test`) and strict assertions (`node:assert/strict`) across both backend and frontend suites (`*.test.mjs`).

- **Why this architecture:**
  - Zero external test-framework dependencies (no Vitest, Jest, or React Testing Library installed), keeping dependency footprint minimal and installation fast.
  - Native ES Module support matching both `server/` (`"type": "module"`) and `client/` (`"type": "module"`).
  - Deterministic, fast execution without requiring MongoDB Atlas, external APIs, or browser automation.

---

## 2. Commands

| Scope | Command | Purpose |
| :--- | :--- | :--- |
| **All Suites (Root)** | `npm test` | Runs `npm --prefix server test && npm --prefix client test`; exits nonzero on any failure |
| **Backend Suite** | `npm --prefix server test` | Runs `node --test tests/*.test.mjs` inside `server/` |
| **Frontend Suite** | `npm --prefix client test` | Runs `node --test tests/*.test.mjs` inside `client/` |
| **Production Build** | `npm run build` | Runs `npm --prefix client run build` (`vite build`) |

---

## 3. Coverage Areas

### Backend (`server/tests/` — 8 files, 19 tests)
- `authAndConfig.test.mjs`: `validateEnv()`, `validateMongoUri()` credential-sanitized errors, `User` email normalization/password exclusion/`comparePassword()`, `authMiddleware` (missing, malformed, invalid, expired JWTs), and `/api/v1/auth/*` (`register`, `login`, `me`, `409` duplicate email).
- `groceryApi.test.mjs`: `GroceryItem` schema validation, 7 canonical categories, 8 units, `normalizeBarcode()`, `normalizeTags()`, authenticated CRUD, `409` duplicate barcode, `404` not-found, and `409` referential delete guard against `Inventory`.
- `inventoryFoundation.test.mjs`: `Inventory` schema/indexes, ownership isolation, and CRUD contracts.
- `inventoryTransactions.test.mjs`: `Transaction` model, all 5 movement types (`ADD`, `RESTOCK`, `CONSUME`, `ADJUST`, `EXPIRED_REMOVAL`), insufficient-stock guard, and atomic session rollback.
- `inventoryQueryEngine.test.mjs`: Search (including barcode), filters, UTC boundaries, smart presets, sorting, summary counts, and query allowlist validation.
- `alertService.test.mjs` & `alertApi.test.mjs`: `Notification` schema/indexes, `LOW_STOCK` / `EXPIRING_SOON` / `EXPIRED` evaluation, duplicate prevention, lifecycle resolution/reactivation, and authenticated alert endpoints.
- `dashboardApi.test.mjs`: User-scoped `getUserDashboardSummary()` aggregation and `/api/v1/dashboard/summary` auth/error handling.

### Frontend (`client/tests/` — 8 files, 27 tests)
- `authIntegration.test.mjs`: `tokenStorage` (`sessionStorage` persistence/clearing and non-browser fallback), `authService` (`/v1/auth/*` endpoints and `AxiosError` propagation), and `authSlice` (initial state, register/login success & failure, `restoreSessionThunk`, and `logout`).
- `groceryIntegration.test.mjs`: `groceryService` and `grocerySlice` CRUD, stale-request race guard, and abort handling.
- `inventoryIntegration.test.mjs` & `inventoryFilters.test.mjs`: `inventoryService`, `inventorySlice`, 5 transaction types, URL-synced filters/presets, and `apiClient` 401 unauthorized handler.
- `alertsIntegration.test.mjs`: `alertService` and `alertsSlice` pagination, unread counts, and read/dismiss lifecycle.
- `dashboardIntegration.test.mjs`: `dashboardService` and `dashboardSlice` loading, error/retry, and logout reset.
- `formatters.test.mjs`: INR (`en-IN`, `₹`) currency formatting and `en-IN` date/time helpers (`formatDisplayDate`, `formatDateTime`).
- `paginationBar.test.mjs`: `getPaginationMeta()` and `PaginationBar` adoption across `GroceryCataloguePage`, `InventoryPage`, and `AlertsPage`.

---

## 4. Isolation, Mocking & External Service Independence

- **Zero External Dependencies:** All automated tests run completely offline without MongoDB Atlas, external APIs, or browser automation.
- **Backend HTTP & Mongoose Mocks:** API route tests spin up Express via `createApp()` on an ephemeral local loopback socket (`127.0.0.1:0`), stub Mongoose model/session methods in-memory, and always restore original methods, environment variables, and `server.close()` inside `finally` blocks.
- **Frontend Mocks:** Service and Redux slice tests replace `apiClient.defaults.adapter` and mock `globalThis.window.sessionStorage` in memory, restoring originals in `finally` blocks.

---

## 5. Defect Resolved & Known Limitations

- **Task 1 Notification Buffering Timeout Fix (`server/tests/inventoryTransactions.test.mjs`):** `inventoryController` triggers post-commit `syncInventoryAlerts()`, which calls `Notification.bulkWrite()`. Previously only `Notification.find` was mocked, causing a 10-second Mongoose buffering timeout (`10219.05ms`). Mocking and restoring `Notification.bulkWrite` reduced the test duration to `93.40ms` with zero buffering timeouts.
- **Known Limitation:** Frontend React component DOM rendering is not tested via RTL/Vitest in this zero-dependency setup; visual, layout, and DOM interactions are verified through owner-led Chrome testing (Phases 2–10) plus static and unit/integration checks.

---

## 6. Observed Final Validation Results (`2026-12-09`)

- `npm --prefix server test`: **19/19 passed** (`0` failed, `0` skipped)
- `npm --prefix client test`: **27/27 passed** (`0` failed, `0` skipped, `815.02ms`)
- `npm test` (root): **46/46 passed** (`0` failed, `0` skipped)
- `npm run build`: **Passed** (`vite build`, `7.00s`)

---

## 7. Continuous Integration (`.github/workflows/ci.yml`)

- **Triggers:** `push` and `pull_request` targeting `main`.
- **Permissions:** Least-privilege `contents: read`.
- **Environment:** `ubuntu-latest` with Node.js `22` and npm caching across root, `client/`, and `server/` `package-lock.json` files.
- **Job (`test-and-build`):** Installs dependencies via `npm ci` (root, `client`, `server`), executes `npm test` (requiring no MongoDB Atlas credentials or external services), and verifies `npm run build`.
- **Inspecting Results:** Once pushed to GitHub, open the repository **Actions** tab and select the **CI** workflow to view step logs and status.
