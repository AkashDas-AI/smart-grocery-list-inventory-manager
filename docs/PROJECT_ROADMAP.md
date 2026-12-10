# Project Roadmap — 12-Phase Development Plan

> **Project:** Smart Grocery List & Inventory Manager
> **Author:** Akash Das
> **Last Updated:** 2026-12-09

---

## Roadmap Status Summary

| Phase | Name | Status | Dependencies |
| :--- | :--- | :--- | :--- |
| Phase 1 | Project Setup | COMPLETED | Documentation Initialization |
| Phase 2 | Frontend Creation | COMPLETED | Phase 1 |
| Phase 3 | Backend Setup | COMPLETED | Phase 1 |
| Phase 4 | MongoDB Connection | COMPLETED | Phase 3 |
| Phase 5 | Authentication | COMPLETED | Phase 2, Phase 3, Phase 4 |
| Phase 6 | Grocery Item CRUD | COMPLETED | Phase 4, Phase 5 |
| Phase 7 | Inventory Quantity Updates | COMPLETED | Phase 6 |
| Phase 8 | Low-stock and Expiry Alerts | COMPLETED | Phase 6, Phase 7 |
| Phase 9 | Dashboard and Filters | COMPLETED | Phase 6, Phase 7, Phase 8 |
| Phase 10 | UI Polishing | COMPLETED | Phase 2–9 |
| Phase 11 | Testing and Debugging | COMPLETED | Phase 1–10 |
| Phase 12 | GitHub Upload and Documentation | COMPLETED | Phase 1–11 |

> [!IMPORTANT]
> A phase may only be marked **Completed** when its acceptance criteria have been implemented and verified.

---

## Phase Breakdown

### Phase 1 – Project Setup
- **Status:** COMPLETED (Final acceptance audit passed on 2026-12-08)
- **Objectives:**
  - Initialize the repository structure (`client/` and `server/`).
  - Configure Git (`.gitignore`), environment variable templates (`.env.example`), `README.md`, and root/package manifests.
- **Acceptance Criteria:**
  - Clean folder structure created (`docs/FOLDER_STRUCTURE.md` documented).
  - `.gitignore` excludes `node_modules`, `.env`, and build artifacts.
  - Frontend production build succeeds and backend `/api/health` responds cleanly.
  - `docs/` updated with exact folder layout and setup instructions.

### Phase 2 – Frontend Creation
- **Status:** COMPLETED (Tasks 1–7 implemented, validated, and formally closed on 2026-12-08)
- **Dependencies:** Phase 1
- **Objectives:**
  - Initialize the React application.
  - Set up routing, base layout, navigation shell, and folder structure (`components/`, `pages/`, `services/`, etc.).
- **Completed Tasks (Tasks 1–7):**
  - Task 1: Design System & Reusable UI Foundation (`COMPLETED` — including Modal accessibility audit)
  - Task 2: Application Layout, Navigation, and Routing (`COMPLETED`)
  - Task 3: Dashboard Interface with Recharts & Demo Data (`COMPLETED`)
  - Task 4: Grocery Catalogue & Inventory Interfaces (`COMPLETED`)
  - Task 5: Shopping Lists & Alerts Interfaces (`COMPLETED`)
  - Task 6: Redux Toolkit State & Axios Service Consolidation (`COMPLETED`)
  - Task 7: Responsive Design, Accessibility & Frontend Validation (`COMPLETED`)
- **Acceptance Criteria:**
  - React dev server starts cleanly without errors.
  - Base routes and layout render properly across Desktop, Tablet, and Mobile.
  - Design system, architecture, and execution records synchronized in `docs/`.

### Phase 3 – Backend Setup
- **Status:** COMPLETED (Tasks 1–3 implemented and validated; Task 4 formal closure passed on 2026-12-09)
- **Dependencies:** Phase 1
- **Objectives:**
  - Initialize the Node.js backend server.
  - Configure middleware (JSON parsing, CORS, Helmet, centralized error handling) and health-check endpoint.
- **Completed Tasks (Tasks 1–4):**
  - Task 1: Backend Foundation & Environment Configuration (`COMPLETED`)
  - Task 2: Security Middleware, CORS, Helmet & Centralized Error Handling (`COMPLETED`)
  - Task 3: Modular `/api` + `/api/v1` Routing & Response Conventions (`COMPLETED`)
  - Task 4: Final Audit & Formal Closure (`COMPLETED`)
- **Acceptance Criteria:**
  - Backend server starts in development and production modes and responds to `/api/health` and `/api/v1/health`.
  - `app.js` imports independently without binding a port.
  - `FOLDER_STRUCTURE.md`, `SYSTEM_ARCHITECTURE.md`, and `EXECUTION_LOG.md` synchronized.

### Phase 4 – MongoDB Connection
- **Status:** COMPLETED (Tasks 1–4 implemented, live Atlas-verified, and formally closed on 2026-12-09)
- **Dependencies:** Phase 3
- **Objectives:**
  - Configure MongoDB Atlas connection using environment variables.
  - Handle connection success, failure, readiness reporting, and graceful shutdown.
- **Completed Tasks (Tasks 1–4):**
  - Task 1: Mongoose Setup & `MONGO_URI` Validation (`COMPLETED`)
  - Task 2: Server Lifecycle, Graceful Shutdown & `/api/ready` + `/api/v1/ready` (`COMPLETED`)
  - Task 3: Dedicated Atlas User (`smart_grocery_app`), Network Access & Live Integration (`COMPLETED`)
  - Task 4: Final Audit & Formal Closure (`COMPLETED`)
- **Acceptance Criteria:**
  - Backend connects reliably to MongoDB Atlas (`smart_grocery_manager`) without hardcoding credentials.
  - Readiness (`200` connected / `503` disconnected) and liveness (`200`) contracts verified.
  - `SYSTEM_ARCHITECTURE.md`, `TECHNOLOGY_STACK.md`, `FOLDER_STRUCTURE.md`, and `EXECUTION_LOG.md` synchronized.

### Phase 5 – Authentication
- **Status:** COMPLETED (Tasks 1–4 implemented, live Atlas-verified, and formally closed on 2026-12-09)
- **Dependencies:** Phase 2, Phase 3, Phase 4
- **Objectives:**
  - Implement user registration, login, password hashing, token issuance, and auth middleware.
  - Implement frontend auth pages, protected routes, and session state.
- **Completed Tasks (Tasks 1–4):**
  - Task 1: `User` Model, JWT Configuration & `protect` Auth Middleware (`COMPLETED`)
  - Task 2: `/api/v1/auth/*` Endpoints (`register`, `login`, `me`) & `express-validator` Rules (`COMPLETED`)
  - Task 3: Frontend Redux Auth Slice, `sessionStorage` Persistence, Axios Interceptors, `LoginPage`, `RegisterPage`, `ProtectedRoute`, `GuestOnlyRoute` & Live Atlas E2E Verification (`COMPLETED`)
  - Task 4: Final Authentication Audit & Formal Phase Closure (`COMPLETED`)
- **Acceptance Criteria:**
  - Users can register, log in, and access protected endpoints.
  - Unauthorized requests are rejected with `401`.
  - Authentication workflow, security decisions, and live Atlas E2E evidence documented in `EXECUTION_LOG.md` and `SYSTEM_ARCHITECTURE.md`.

### Phase 6 – Grocery Item CRUD
- **Status:** COMPLETED (Tasks 1–3 implemented, verified, and manually accepted; formally closed on 2026-12-09)
- **Dependencies:** Phase 4, Phase 5
- **Objectives:**
  - Design and implement the Grocery Item schema/model.
  - Build backend CRUD endpoints scoped to authenticated users (shared catalogue).
  - Build frontend forms, item list, edit, delete, search/filter, and pagination flows.
- **Completed Tasks (Tasks 1–3):**
  - Task 1: `GroceryItem` Model & `/api/v1/grocery-items` Backend CRUD API (`COMPLETED`)
  - Task 2: Frontend Grocery Catalogue Integration & CRUD (`COMPLETED`)
  - Task 3: Search/Filter UX & Integration Consolidation (`COMPLETED`)
- **Acceptance Criteria:**
  - Authenticated users can create, read, update, and delete shared catalogue grocery items.
  - Unauthenticated requests are rejected with `401`, and Phase 7 `Inventory` deletion referential integrity is guarded.

### Phase 7 – Inventory Quantity Updates
- **Status:** COMPLETED (Tasks 1–3 implemented, automated-tested, and manually verified by the project owner; formally closed on 2026-12-09)
- **Dependencies:** Phase 6
- **Objectives:**
  - Implement the `Inventory` schema/model and foundational user-scoped CRUD API (Task 1).
  - Implement dedicated quantity increment/decrement/restock/adjust/expired-removal workflows and `Transaction` audit logging (Task 2).
  - Implement frontend inventory management & quantity-update UI (Task 3).
- **Completed Tasks (Tasks 1–3):**
  - Task 1: `Inventory` Model & `/api/v1/inventory` Foundational API (`COMPLETED`)
  - Task 2: Inventory Quantity Management & Atomic `Transaction` Handling (`COMPLETED`)
  - Task 3: Frontend Inventory Management, Quantity Operations & Transaction History UI (`COMPLETED`)
- **Acceptance Criteria:**
  - Quantities update atomically in both frontend Redux state and MongoDB Atlas via Mongoose session transactions.
  - Invalid/negative quantity updates and insufficient-stock deductions are prevented.

### Phase 8 – Low-stock and Expiry Alerts
- **Status:** COMPLETED (Tasks 1–3 implemented, automated-tested, and manually verified by the project owner across Atlas, API, Chrome, and mobile; formally closed on 2026-12-09)
- **Dependencies:** Phase 6, Phase 7
- **Objectives:**
  - Implement `Notification` schema, duplicate-prevention lifecycle, and `alertService` evaluation/sync (Task 1).
  - Implement authenticated alert feed, unread count, read, and dismiss APIs (Task 2).
  - Implement frontend alerts UI and lifecycle integration (Task 3).
- **Completed Tasks (Tasks 1–3):**
  - Task 1: `Notification` Model, `alertService` & Post-Commit Inventory Alert Sync (`COMPLETED`)
  - Task 2: Alert Feed, Unread Count & Read/Dismiss Lifecycle APIs (`COMPLETED`)
  - Task 3: Frontend Alerts Integration & Header/Sidebar Unread Counts (`COMPLETED`)
- **Acceptance Criteria:**
  - `LOW_STOCK`, `EXPIRING_SOON`, and `EXPIRED` alerts are accurately computed, deduplicated, and displayed.
  - Edge cases (missing expiry date, zero `minimumStock`, UTC date boundaries, read/dismiss lifecycle, and inventory deletion cleanup) are handled and owner-verified.

### Phase 9 – Dashboard and Filters
- **Status:** COMPLETED (`2026-12-09`)
- **Dependencies:** Phase 6, Phase 7, Phase 8
- **Objectives:**
  - Implement unified backend inventory search, filtering, smart presets, sorting, and aggregation summary counts (Task 1).
  - Build dashboard analytics API (Task 2) and frontend dashboard/filter integration (Task 3).
  - Standardize currency presentation to INR (`en-IN`, `₹`) and complete owner-led live API and Chrome verification (Task 4).
- **Completed Tasks (Tasks 1–4):**
  - Task 1: Backend Inventory Filtering & Query Engine (`COMPLETED` — `01546ab`)
  - Task 2: Dashboard Analytics Backend API (`COMPLETED` — `3e9fb26`)
  - Task 3: Frontend Dashboard & Filter Integration (`COMPLETED` — `e2f2d6d`, INR correction `acc43c3e3b9172466c61424a942c0416aadb6763`)
  - Task 4: Owner Manual Verification & Final Acceptance (`COMPLETED` — live API, Atlas, and Chrome verification accepted)
- **Acceptance Criteria:**
  - Dashboard metrics match actual user inventory data.
  - Search and filters work smoothly together without stale state.

### Phase 10 – UI Polishing
- **Status:** COMPLETED (`2026-12-09`)
- **Dependencies:** Phase 2–9
- **Objectives:**
  - Refine visual hierarchy, spacing, typography, color contrast, and responsive layouts.
  - Verify loading, empty, and error states across all views.
- **Completed Tasks (Tasks 1–3):**
  - Task 1: Application Shell, Copy, and INR/Locale Consistency (`COMPLETED` — `6330526a92dd911957d129c414b480fe0cda8e2b`)
  - Task 2: Final UI Polish and Design-System Consistency (`COMPLETED` — `46a712245c1582b59e9c7d524cbee1993f106f84`)
  - Task 3: Owner Manual Chrome Verification & Final Acceptance (`COMPLETED` — shell, INR/locale, pagination, responsive layouts, and feedback messages verified)
- **Acceptance Criteria:**
  - Consistent, responsive UI across mobile and desktop viewports.
  - All interactive states provide clear user feedback.

### Phase 11 – Testing and Debugging
- **Status:** COMPLETED (`2026-12-09`)
- **Dependencies:** Phase 1–10
- **Objectives:**
  - Execute unit, integration, API, authentication, and edge-case tests.
  - Verify production builds and resolve discovered bugs.
- **Completed Tasks (Tasks 1–3):**
  - Task 1: Backend Test Reliability & Coverage (`COMPLETED` — `fc0528f8fffa29df9b488c536d9a54bc6bc87c72`)
  - Task 2: Frontend Authentication Tests & Testing Documentation (`COMPLETED` — `28961ecfc890f3dfe3b6cdf9311b4302803986ae`)
  - Task 3: Automated Suite Validation & Final Acceptance (`COMPLETED` — `46/46` tests and production build verified)
- **Acceptance Criteria:**
  - All planned test suites and build checks pass.
  - `TESTING_DOCUMENTATION.md` records commands, actual results, and bug fixes.

### Phase 12 – GitHub Upload and Documentation
- **Status:** COMPLETED (`2026-12-10`)
- **Dependencies:** Phase 1–11
- **Objectives:**
  - Perform final documentation audit against the source code.
  - Prepare `README.md`, `LICENSE`, and `.github/workflows/ci.yml`, and push the verified codebase to GitHub.
- **Completed Tasks (Tasks 1–4):**
  - Task 1: Repository Security and GitHub Readiness Audit (`COMPLETED` — `85a02cde043a5bb5627f2d8e21810aacffc9d87d`)
  - Task 2: Professional GitHub README and Documentation (`COMPLETED` — `8847e53d50fd1dcb0c9864d06b706f96378d9556`)
  - Task 3: GitHub Actions CI and Final Publication Validation (`COMPLETED` — `94420d888e6b0997e98d93ae236c957ee07304bc`, `820a2627d46145956546e50838b5bdddb1891a0c`)
  - Task 4: GitHub Repository Publication & Formal Phase 12 Closure (`COMPLETED` — published to `https://github.com/AkashDas-AI/smart-grocery-list-inventory-manager`, CI run `48548658347` passed)
- **Acceptance Criteria:**
  - All `docs/` files match the final implementation.
  - Repository is cleanly published to GitHub with no secrets committed.

---

## Post-Phase 12 Repository Enhancements (Outside the 12-Phase Roadmap)

> [!NOTE]
> All 12 official project phases (Phases 1–12) are **COMPLETED** and formally closed. Any enhancements made after Phase 12 closure are recorded separately here and do not reopen or extend Phase 12.

- **2026-12-10 — README Table of Contents (`9a816f84ecc70d3d42fda88897541fbbca02874c`):** Added a clickable `## Table of Contents` below the technology badges in `README.md` with 19/19 validated section anchors and 11/11 verified screenshot links.
