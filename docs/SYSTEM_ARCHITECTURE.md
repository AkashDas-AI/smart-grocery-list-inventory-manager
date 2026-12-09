# System Architecture

> **Project:** Smart Grocery List & Inventory Manager
> **Author:** Akash Das
> **Last Updated:** 2026-12-08
> **Status:** Approved Architecture / Planned Implementation (No source code implemented yet)

---

## 1. High-Level Architecture

The application is designed as a **three-tier full-stack web application** following a decoupled Client–Server architecture:

1. **Presentation Tier (Frontend — React + Vite + Redux Toolkit):**
   - Renders the user interface styled with Tailwind CSS, handles client-side routing via React Router DOM, manages global state with Redux Toolkit, visualizes analytics with Recharts, and communicates with the backend via Axios.
2. **Application Tier (Backend — Node.js + Express.js REST API):**
   - Exposes RESTful endpoints secured with Helmet, CORS, JWT authentication, bcryptjs password hashing, and express-validator input validation; executes business logic (product catalogue management, inventory stock movements, low-stock/expiry alerts, shopping lists) and handles errors consistently.
3. **Data Tier (Database — MongoDB Atlas + Mongoose):**
   - Persists data across six collections (`users`, `groceryitems`, `inventories`, `shoppinglists`, `transactions`, `notifications`) with schema validation, user-ownership scoping, and indexes.

```mermaid
flowchart LR
    User["User (Browser)"] -->|"Interacts with UI"| Frontend["React + Vite Frontend (Vercel)"]
    Frontend -->|"Axios HTTP / JSON + JWT"| Backend["Node.js / Express.js API (Render)"]
    Backend -->|"Mongoose ODM Queries / Writes"| Database[("MongoDB Atlas (6 Collections)")]
    Database -->|"Documents / Results"| Backend
    Backend -->|"JSON Response + Status Code"| Frontend
```

---

## 2. Planned Request–Response Lifecycle

1. **User Action:** The user performs an action in the React UI (e.g., adding a grocery item or updating quantity).
2. **API Request:** The frontend API service sends an HTTP request (`GET`, `POST`, `PUT`, `PATCH`, or `DELETE`) with JSON payload and authentication token (for protected routes).
3. **Middleware Pipeline:**
   - CORS & JSON body parsing.
   - Authentication middleware verifies the token and attaches the authenticated user identity.
   - Validation middleware checks request parameters and body fields.
4. **Controller & Service Layer:**
   - Controller delegates business logic to services/models, ensuring the authenticated user owns the target resource.
5. **Database Operation:**
   - MongoDB executes the query or mutation and returns the result.
6. **Response:**
   - Backend returns a structured JSON response with an appropriate HTTP status code (`200`, `201`, `400`, `401`, `403`, `404`, `500`).
7. **UI Update:**
   - Frontend updates local state and renders the updated view, loading indicator, or error message.

---

## 3. Planned Module Integration

```mermaid
flowchart TD
    Auth["Authentication Module"] -->|"Protects & scopes"| Items["Grocery Item CRUD Module"]
    Items -->|"Provides item data"| Inventory["Inventory Quantity Module"]
    Items -->|"Provides stock & dates"| Alerts["Low-Stock & Expiry Alerts Module"]
    Inventory -->|"Triggers stock recalculation"| Alerts
    Items -->|"Feeds item list"| Dashboard["Dashboard & Filtering Module"]
    Alerts -->|"Feeds alert counts & badges"| Dashboard
```

---

## 4. Implemented Frontend Layout & Route Hierarchy (Phase 2)

- **Shell (`client/src/layouts/AppLayout.jsx`):**
  - Desktop (`lg+`): Fixed `w-64` `Sidebar` on the left (`SidebarBrand` + `SidebarNav` using React Router `NavLink`), sticky `TopHeader`, and scrollable main content (`<main>` with `max-w-6xl` and `<Outlet />`).
  - Tablet/Mobile (`< lg`): Collapsible `MobileDrawer` triggered by the `TopHeader` hamburger button, with focus trapping, `Escape`/backdrop dismissal, body scroll locking, and focus restoration.
- **Route Hierarchy (`client/src/App.jsx`):**
  - Uses `React.lazy()` and `<Suspense fallback={<LoadingState label="Loading page..." />}>` for route-level code splitting (isolating `DashboardPage`/Recharts from lighter routes).
  - `/` → redirects to `/dashboard`
  - `/dashboard` → `DashboardPage` (placeholder)
  - `/grocery` → `GroceryCataloguePage` (placeholder)
  - `/inventory` → `InventoryPage` (placeholder)
  - `/shopping-lists` → `ShoppingListsPage` (placeholder)
  - `/alerts` → `AlertsPage` (placeholder)
  - `/design-system` → `DesignSystemPreview` (temporary Task 1 showcase)
  - `*` → `NotFoundPage`
- **Dashboard Feature Structure (`client/src/features/dashboard/`):**
  - `data/dashboardDemoData.js`: Temporary, strictly illustrative static dataset (`DEMO_SUMMARY_METRICS`, `DEMO_CATEGORY_DISTRIBUTION`, `DEMO_EXPIRING_ITEMS`, `DEMO_LOW_STOCK_ITEMS`, `DEMO_RECENT_ACTIVITY`) separated from JSX for easy replacement with API data in Phase 9.
  - `components/`: `SummaryCards.jsx`, `CategoryOverviewChart.jsx` (Recharts `ResponsiveContainer` + `BarChart`), `ExpiringSoonCard.jsx`, `LowStockCard.jsx`, `RecentActivityCard.jsx`.
- **Grocery Catalogue Feature Structure (`client/src/features/grocery/`):**
  - `data/groceryDemoData.js`: Temporary reusable product catalogue dataset (`DEMO_GROCERY_PRODUCTS` with `name`, `genericName`, `category`, `tags`, `unit`, `averageShelfLifeDays`, `barcode`), strictly separate from user-specific inventory.
  - `components/`: `ProductCatalogueList.jsx` (responsive `md+` table and mobile card list) and `ProductFormModal.jsx` (presentation-only validation preview using `Modal`).
- **Inventory Feature Structure (`client/src/features/inventory/`):**
  - `data/inventoryDemoData.js`: Temporary user-specific stock dataset (`DEMO_INVENTORY_ITEMS` referencing `productId` and `userId`, with `quantity`, `minimumStock`, `storageLocation`, `purchasePrice`, `expiryDate`).
  - `components/`: `InventorySummaryStrip.jsx` and `InventoryList.jsx` (responsive `md+` table and mobile card list with distinct Normal Stock, Low Stock, Expiring Soon, and Expired badges).
- **Shopping Lists Feature Structure (`client/src/features/shopping-list/`):**
  - `data/shoppingListDemoData.js`: Temporary user-owned shopping lists (`DEMO_SHOPPING_LISTS`) with item quantities, estimated prices, and purchased flags.
  - `components/`: `ShoppingListSummary.jsx`, `ShoppingListCards.jsx`, `ShoppingListDetail.jsx` (interactive local-only completion toggle + presentation-only Add Item preview), and `AddShoppingListModal.jsx` (accessible `Modal` validation preview).
- **Alerts Feature Structure (`client/src/features/alerts/`):**
  - `data/alertsDemoData.js`: Temporary illustrative `Notification` records (`DEMO_ALERTS`) across `Low Stock`, `Expiring Soon`, and `Expired Items`.
  - `components/`: `AlertsSummaryStrip.jsx`, `AlertFilterBar.jsx` (category filter tabs + search + clear), and `AlertList.jsx`.
- **Redux Toolkit State Architecture (`client/src/store/`):**
  - `store.js`: Configures `grocery`, `inventory`, `shoppingList`, and `alerts` slices (`configureStore`).
  - `slices/grocerySlice.js`, `inventorySlice.js`, `shoppingListSlice.js` (with `selectShoppingList` & `toggleShoppingListItem`), and `alertsSlice.js`: Manage shared domain state initialized from temporary demo data (`isDemo: true`, `status: 'idle'`, `error: null`). Purely local UI state (search drafts, filter dropdowns, modal/drawer open state, temporary form inputs) remains in component `useState`.
- **Axios HTTP Service Foundation (`client/src/services/`):**
  - `apiClient.js`: Centralized Axios instance configured with `VITE_API_BASE_URL || '/api'`, `10000ms` timeout, JSON headers, and `normalizeApiError` response interceptor. Ready for feature service modules in Phases 5–9.

---

## 5. Implemented Backend Foundation & Configuration (Phase 3 – Task 1)

- **Centralized Environment Configuration (`server/src/config/env.js`):**
  - Loads root `.env` via `dotenv` and validates `NODE_ENV` (`development` | `test` | `production`), `PORT` (`1`–`65535`, default `5000`), and `CLIENT_URL` (`http:`/`https:` URL, default `http://localhost:5173`), throwing explicit startup errors on invalid values. Reserves `MONGO_URI` for Phase 4 without connecting.
- **Application vs. Server Separation (`server/src/app.js` & `server/src/server.js`):**
  - `app.js` exports `createApp(config)` and default `app` without calling `app.listen()`.
  - `server.js` binds `env.port`, logs startup mode/port, handles `EADDRINUSE`/`EACCES` startup errors, and handles `SIGINT`/`SIGTERM` graceful shutdown.
- **Middleware Pipeline Order (`server/src/app.js`):**
  1. `helmet()` — Default HTTP security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, CSP, etc.).
  2. `cors(...)` — Origin-restricted to `config.clientUrl` (allows non-browser/no-origin requests; rejects unapproved origins with `403` `AppError`; no `credentials` before auth).
  3. `express.json({ limit: '10kb' })` — JSON body parsing with `10kb` payload limit.
  4. Centralized API Router (`server/src/routes/index.js` mounted at `/api`):
     - Preserves `GET /api/health` for backwards compatibility, monitoring, and the Vite `/api` proxy.
     - Mounts `v1Router` (`server/src/routes/v1/index.js`) at `/api/v1` (serving `GET /api/v1/health` now and future Phase 5–9 feature routes).
  5. `notFoundHandler` (`server/src/middleware/errorMiddleware.js`) — Forwards unmatched routes as `404` `AppError`.
  6. `createErrorHandler(config)` (`server/src/middleware/errorMiddleware.js`) — Final centralized error middleware returning `{ success: false, message }` (plus `stack` only when `nodeEnv !== 'production'`, masking 5xx internals as `'Internal server error'` in production, and handling malformed JSON `400` and oversized `413` payloads).
- **API Response & Controller Conventions:**
  - **Success (`server/src/utils/apiResponse.js`):** Future controllers send responses via `sendSuccess(res, { statusCode, message, data })` (`{ success: true, message }` plus optional `data` when defined).
  - **Failure (`server/src/utils/AppError.js`):** Controllers wrap async handlers with `asyncHandler` and throw `AppError` (or forward via `next(err)`) to reach the single centralized error middleware.
  - **Separation of Responsibilities:** Routes map HTTP paths/middleware -> Controllers parse requests, call Services, and return `sendSuccess` -> Services encapsulate business/DB logic (Phases 4–9).

---

## 6. Implemented Database Connection Foundation (Phase 4 – Task 1)

- **Environment Validation (`server/src/config/env.js`):**
  - `validateMongoUri(uri)` validates both `mongodb+srv://` and multi-host standard `mongodb://` replica-set URIs (used when local DNS blocks SRV lookups) without ever exposing the URI or credentials in error messages or logs.
- **Database Connection Module (`server/src/config/database.js`):**
  - Uses `mongoose` (`^9.13.3`) and does **not** auto-connect on import.
  - Exports `connectDB(uri)` (deduplicates concurrent calls via `pendingConnection`, skips if `readyState === 1`, and sanitizes error messages without exposing credentials), `disconnectDB()`, and `getConnectionState()`.
  - **Atlas User Scope:** Dedicated `smart_grocery_app` user (`SCRAM`) scoped strictly to `readWrite@smart_grocery_manager` on `JobTrackerCluster`.
- **Server Startup & Graceful Shutdown (`server/src/server.js`, Phase 4 – Task 2):**
  - **Production (`NODE_ENV=production`):** Requires `MONGO_URI` and a successful `connectDB()` before binding the HTTP port; aborts with exit code `1` and a sanitized message if either fails.
  - **Development (`NODE_ENV !== 'production'`):** Attempts `connectDB()` when `MONGO_URI` is set; if `MONGO_URI` is absent or unreachable, logs a warning and starts in **degraded mode** (HTTP server active, readiness returning `503`).
  - **Graceful Shutdown (`SIGINT` / `SIGTERM`):** Guards against duplicate signals, closes `httpServer` to drain active requests, calls `disconnectDB()`, and exits cleanly with a 10s safety timeout.
- **Liveness vs. Readiness Endpoints (`server/src/controllers/healthController.js`):**
  - **Liveness (`GET /api/health`, `GET /api/v1/health`):** Returns `200 OK` whenever the Express process is alive.
  - **Readiness (`GET /api/ready`, `GET /api/v1/ready`):** Returns `200 OK` (`{ success: true, data: { database: 'connected' } }`) when `readyState === 1`, and `503 Service Unavailable` (`{ success: false, data: { database: <status> } }`) otherwise, without exposing URIs or credentials.

---

## 7. Implemented Authentication Foundation (Phase 5 – Task 1)

- **User Model (`server/src/models/User.js`):**
  - Mongoose schema with `name`, `email` (unique, lowercase, trimmed), `password` (`select: false`, `toJSON`/`toObject` stripped), `timestamps: true`, `pre('save')` `bcryptjs` hashing (`isModified('password')` guard), and `comparePassword()` method.
- **JWT Configuration (`server/src/config/auth.js`):**
  - Separate from `config/database.js`. `validateAuthConfig()` validates `JWT_SECRET` (minimum 16 characters, never logged or hardcoded) and `JWT_EXPIRES_IN` (defaults to `'1d'`). Exports `getAuthConfig()`, `signAccessToken(userId)`, and `verifyAccessToken(token)`.
- **Authentication Middleware (`server/src/middleware/authMiddleware.js`):**
  - `createAuthMiddleware()` / `protect` extracts `Authorization: Bearer <token>`, verifies JWT signature/expiration, loads the user from MongoDB (excluding `password`), attaches `{ id, name, email }` to `req.user`, and forwards `401` `AppError` for missing/malformed/invalid/expired/orphaned tokens while preserving `500` for server/configuration errors.
- **Authentication API Endpoints (`server/src/routes/authRoutes.js`, `controllers/authController.js`, Phase 5 – Task 2):**
  - `POST /api/v1/auth/register`: Validates `{ name, email, password }` via `express-validator` (`registerValidator` + `validateRequest`), rejects duplicates with `409`, creates `User` (hashing once in `pre('save')`), and returns `201` `{ success: true, data: { user: { id, name, email }, token } }`.
  - `POST /api/v1/auth/login`: Validates `{ email, password }` (`loginValidator` + `validateRequest`), loads `User` with `.select('+password')`, compares via `comparePassword()`, returns `401` `"Invalid email or password."` for both unknown email and wrong password (preventing user enumeration), or `200` `{ success: true, data: { user: { id, name, email }, token } }`.
  - `GET /api/v1/auth/me`: Protected by `protect`; returns `200` `{ success: true, data: { user: req.user } }`.
  - **Production Startup Guard:** `server.js` validates `getAuthConfig()` (`JWT_SECRET`) before binding the HTTP port in `production` mode.
- **Frontend Authentication Architecture (Phase 5 – Task 3):**
  - **Session Storage (`client/src/services/tokenStorage.js`):** Stores the JWT access token in `sessionStorage` (`smart_grocery_auth_token`) rather than `localStorage` or browser memory-only; limits persistence to the current browser tab session while still requiring XSS hygiene since JavaScript can access `sessionStorage`. Passwords are never persisted.
  - **Axios Interceptors (`client/src/services/apiClient.js` & `authService.js`):** Request interceptor attaches `Authorization: Bearer <token>` from `getStoredToken()`; response interceptor clears `sessionStorage` and invokes `unauthorizedHandler` (`store.dispatch(logout())` wired in `main.jsx` to avoid circular imports) only on `401` from non-credential endpoints when a token was present (never clearing valid sessions on `400` or `409`).
  - **Redux Auth State (`client/src/store/slices/authSlice.js`):** Manages `{ user, token, isAuthenticated, status, isRestoring, error }` with `registerThunk`, `loginThunk`, `restoreSessionThunk` (single-flight guarded in `App.jsx` via `useRef`), `logout`, and `clearAuthError`.
  - **Protected Routes & Auth UI (`ProtectedRoute.jsx`, `GuestOnlyRoute.jsx`, `LoginPage.jsx`, `RegisterPage.jsx`, `TopHeader.jsx`):** `ProtectedRoute` waits for `isRestoring` before redirecting unauthenticated users to `/login` (preserving `location` in `state.from`); `GuestOnlyRoute` redirects authenticated users from `/login` and `/register` to `/dashboard`; `TopHeader` displays `user.name` and a `Logout` button; `/design-system` remains publicly accessible without exposing private data.

---

## 8. Implemented Dashboard Analytics API (Phase 9 – Task 2)

- **Endpoint (`GET /api/v1/dashboard/summary`):** Protected by `protect` JWT middleware (`server/src/routes/dashboardRoutes.js`, `controllers/dashboardController.js`, `services/dashboardService.js`). Scopes all queries exclusively to `req.user.id`.
- **Aggregation & Data Sources:**
  - Executes `Inventory.aggregate(pipeline)` (`$match { userId }` -> `$lookup groceryitems` -> `$unwind` -> `$facet`) in parallel with `Transaction.find({ userId }).populate('productId', 'name unit').sort({ createdAt: -1 }).limit(5)`.
  - Reuses `getUtcDateBoundaries()` from `inventoryQueryService.js` (`expired`: `expiryDate < todayUtcStart`; `expiringSoon`: `todayUtcStart <= expiryDate < todayUtcStart + 4 days`; `lowStock`: `quantity <= minimumStock`; `expiryDate: null` excluded from expiry classifications).
- **Response Contract (`200 OK`):**
  - `data.summary`: `{ totalItems, lowStockCount, expiringSoonCount, expiredCount }`
  - `data.categoryDistribution`: `[{ category, items }]`
  - `data.storageDistribution`: `[{ location, items }]`
  - `data.expiringItems`: top 5 expired/expiring-soon items (`{ id, name, category, quantity, unit, storageLocation, expiryDate, status }`)
  - `data.lowStockItems`: top 5 low-stock items (`{ id, name, category, quantity, minimumStock, unit, storageLocation }`)
  - `data.recentActivity`: top 5 recent inventory transactions (`{ id, inventoryId, type, productName, unit, quantityChange, previousQuantity, newQuantity, note, createdAt }`)
- **Frontend Dashboard & Inventory Filter Integration (Phase 9 – Task 3):**
  - **Dashboard (`client/src/services/dashboardService.js`, `store/slices/dashboardSlice.js`, `pages/DashboardPage.jsx`):** Fetches `GET /api/v1/dashboard/summary` with `AbortSignal` and `activeFetchRequestId` race guard, resets state on `logout`, and renders live `SummaryCards`, `CategoryOverviewChart`, `ExpiringSoonCard`, `LowStockCard`, and `RecentActivityCard` with `LoadingState`, `ErrorState` (with retry), and empty-inventory states.
  - **Inventory Filters & URL State (`client/src/features/inventory/utils/filterParams.js`, `components/InventoryFilterBar.jsx`, `pages/InventoryPage.jsx`):** Uses React Router `useSearchParams` as the single source of truth for `search` (`300ms` debounced, whitespace-only ignored), `location`, `category`, `tags` (comma-joined `$all` matching), `alert`, `preset` (`cookTonight`, `quickRestock`, `highValuePerishables`), `sort` (`expiryDate`, `purchasePrice`, `quantity`), `page`, and `limit`, supporting browser back/forward sync, removable active filter chips, `Clear All`, and global per-user `summary` counts.
  - **Currency Standard (`client/src/utils/formatters.js`):** All monetary displays use centralized `formatCurrency()` configured with `Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })` (`₹1,50,000.00` Indian digit grouping). Stored numeric `purchasePrice` values, MongoDB schemas, and API contracts remain unchanged.

---

## 9. Architecture Evolution Policy

This document describes the approved architecture alongside implemented Phase 1–2 foundations. Once Phases 3–9 are implemented, concrete backend folder paths, middleware names, route prefixes, and actual sequence flows will be documented here and in dedicated `FRONTEND_ARCHITECTURE.md`, `BACKEND_ARCHITECTURE.md`, `API_DOCUMENTATION.md`, and `AUTHENTICATION_WORKFLOW.md` files.
