# Smart Grocery List & Inventory Manager

A full-stack MERN application for household pantry inventory tracking, reusable grocery catalogue management, atomic stock movement auditing, and automated low-stock and expiry alerts.

![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646cff?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06b6d4?logo=tailwindcss&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ESM-f7df1e?logo=javascript&logoColor=111827)
![Node.js](https://img.shields.io/badge/Node.js-ESM-339933?logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-4.21-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47a248?logo=mongodb&logoColor=white)
![Mongoose](https://img.shields.io/badge/Mongoose-9.13-880000)
![Redux Toolkit](https://img.shields.io/badge/Redux_Toolkit-2.6-764abc?logo=redux&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router-7.2-ca4245?logo=reactrouter&logoColor=white)
![Axios](https://img.shields.io/badge/Axios-1.8-5a29e4?logo=axios&logoColor=white)
![Recharts](https://img.shields.io/badge/Recharts-2.15-047857)
![JWT](https://img.shields.io/badge/Auth-JWT-0f172a?logo=jsonwebtokens&logoColor=white)
![Node Test Runner](https://img.shields.io/badge/Tests-node%3Atest-339933?logo=nodedotjs&logoColor=white)
[![CI](https://github.com/AkashDas-AI/smart-grocery-list-inventory-manager/actions/workflows/ci.yml/badge.svg)](https://github.com/AkashDas-AI/smart-grocery-list-inventory-manager/actions/workflows/ci.yml)
![License: MIT](https://img.shields.io/badge/License-MIT-047857.svg)

---

## Table of Contents

- [1. Project Overview](#1-project-overview)
- [2. Key Features](#2-key-features)
- [3. Application Screenshots](#3-application-screenshots)
- [4. Technology Stack](#4-technology-stack)
- [5. System Architecture](#5-system-architecture)
- [6. Database Design Overview](#6-database-design-overview)
- [7. Project Structure](#7-project-structure)
- [8. Prerequisites](#8-prerequisites)
- [9. Installation and Setup](#9-installation-and-setup)
- [10. Environment Configuration](#10-environment-configuration)
- [11. Running the Application](#11-running-the-application)
- [12. Automated Testing](#12-automated-testing)
- [13. API Overview](#13-api-overview)
- [14. Security Considerations](#14-security-considerations)
- [15. Current Limitations](#15-current-limitations)
- [16. Future Improvements](#16-future-improvements)
- [17. Documentation Index](#17-documentation-index)
- [18. License](#18-license)
- [19. Author](#19-author)

---

## 1. Project Overview

**Smart Grocery List & Inventory Manager** helps individuals and households track pantry stock levels, monitor item expiration dates, and audit every quantity change in one workspace.

A core architectural principle of the application is **domain separation**:

- **Shared Grocery Catalogue (`GroceryItem`):** Stores reusable product definitions (name, generic name, category, tags, unit, average shelf life, and optional barcode).
- **Personal Pantry Inventory (`Inventory`):** Stores user-specific stock records (`userId`, `productId`, quantity, minimum stock threshold, storage location, purchase price in INR, and expiry date).

This separation prevents product metadata duplication across user accounts while isolating personal stock, transactions, alerts, and dashboard analytics per authenticated user.

---

## 2. Key Features

- **User Authentication and Session Protection:** Registration, login, `bcryptjs` password hashing (12 salt rounds), JWT Bearer authentication, `sessionStorage` token persistence, session restoration via `/api/v1/auth/me`, and protected/guest-only client routes.
- **Reusable Grocery Catalogue:** Paginated product catalogue with server-side search (name, generic name, tags, barcode), category filtering across 7 canonical categories, 8 standard units, duplicate barcode conflict detection, and referential delete protection when referenced by inventory records.
- **Pantry Inventory Management:** Full user-scoped inventory CRUD with Indian Rupee (`₹`, `en-IN`) currency formatting and one record per user, product, and expiry date.
- **Atomic Quantity Updates & Transaction Audit Log:** Five stock movement types (`ADD`, `RESTOCK`, `CONSUME`, `ADJUST`, `EXPIRED_REMOVAL`) executed atomically inside MongoDB replica-set sessions with insufficient-stock protection and immutable `Transaction` history.
- **Automated Low-Stock & Expiry Alerts:** Post-mutation evaluation for `LOW_STOCK`, `EXPIRING_SOON` (UTC today through next 3 days), and `EXPIRED` conditions with duplicate prevention, automatic resolution/reopening, unread count badges, and read/dismiss lifecycle actions.
- **Dashboard Analytics & Smart Filters:** User-scoped summary metrics, Recharts category distribution chart, expiring/low-stock/recent-activity cards, and URL-synchronized inventory search, filters, sorting, and smart presets (`lowStock`, `expiringSoon`, `highValuePerishables`, `cookTonight`).
- **Shopping Lists (Demo Preview):** Responsive shopping-list cards, item checkoff toggles, and INR estimated spend preview backed by local Redux state. Backend persistence for `shoppinglists` is not yet implemented and is clearly labeled as a Demo Preview in the interface.
- **Accessible, Responsive Interface:** Desktop sidebar, focus-trapped mobile drawer and modals, table-to-card responsive breakpoints, shared `PaginationBar`, and `role="status"` / `aria-live="polite"` feedback announcements.

---

## 3. Application Screenshots

### Authentication

| Register Page | Login Page |
| :---: | :---: |
| ![Register Page](images/01-register-page.png) | ![Login Page](images/02-login-page.png) |
| *User registration form with client/server validation feedback.* | *User sign-in form with protected route redirection.* |

### Dashboard and Inventory

| Analytics Dashboard | Inventory List |
| :---: | :---: |
| ![Dashboard](images/03-dashboard.png) | ![Inventory List](images/05-grocery-inventory-list.png) |
| *Live summary metrics, category bar chart, expiring items, low-stock overview, and recent activity.* | *User-scoped inventory table with INR pricing, smart presets, URL-synced filters, and pagination.* |

### Inventory Management

| Add Grocery Catalogue Product | Edit Inventory Record |
| :---: | :---: |
| ![Add Grocery Item](images/04-add-grocery-item.png) | ![Edit Inventory Item](images/06-edit-inventory-item.png) |
| *Accessible modal for creating reusable catalogue products.* | *Edit modal populated with existing stock metadata and INR purchase price.* |

### Alerts

| Low-Stock Alerts | Expiry Alerts |
| :---: | :---: |
| ![Low-Stock Alerts](images/07-low-stock-alerts.png) | ![Expiry Alerts](images/08-expiry-alerts.png) |
| *Alerts feed filtered to active low-stock notifications.* | *Expiring-soon and expired inventory alerts with `en-IN` timestamps.* |

### Shopping List (Demo Preview)

| Shopping Lists Interface |
| :---: |
| ![Shopping List Demo Preview](images/09-shopping-list.png) |
| *Interactive Shopping Lists Demo Preview with item checkoff and INR estimated total (local Redux state only; no backend persistence).* |

### Technical Evidence

| MongoDB Atlas Data Explorer (Read-Only) | Chrome DevTools Network Inspection |
| :---: | :---: |
| ![MongoDB Atlas Data](images/10-mongodb-data.png) | ![Chrome DevTools API Inspection](images/11-api-testing.png) |
| *Read-only MongoDB Atlas Data Explorer view of `smart_grocery_manager` collections (`groceryitems`, `inventories`, `notifications`, `transactions`, `users`).* | *Chrome DevTools Network Preview of authenticated read-only `GET /api/v1/dashboard/summary` returning `success: true`.* |

---

## 4. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 6, Tailwind CSS v4, React Router DOM 7.2, Redux Toolkit 2.6, Axios 1.8, Lucide React 0.475, Recharts 2.15 |
| **Backend** | Node.js (ES Modules), Express.js 4.21, Mongoose 9.13, MongoDB Atlas, `jsonwebtoken` 9.0, `bcryptjs` 3.0, `express-validator` 7.3, Helmet 8.0, CORS 2.8, `dotenv` 16.4 |
| **Testing** | Built-in Node.js test runner (`node:test`, `node:assert/strict`) |
| **Tooling & Target Hosting** | `concurrently` 9.1, `nodemon` 3.1, Git/GitHub, Vercel (frontend target), Render (backend target) |

---

## 5. System Architecture

The repository uses a decoupled client-server REST architecture:

1. **Client (`client/`):** A React + Vite SPA communicating over HTTP/JSON via a centralized Axios client (`client/src/services/apiClient.js`). In development, Vite proxies `/api` requests from `http://localhost:5173` to `http://localhost:5000`.
2. **Server (`server/`):** A layered Express application (`routes` -> `middleware` -> `controllers` -> `services` -> `models`). `server/src/app.js` exports `createApp()` without binding a port so HTTP tests can run on ephemeral loopback sockets, while `server/src/server.js` owns database connection and graceful shutdown.
3. **Database:** MongoDB Atlas (`smart_grocery_manager`) accessed through Mongoose 9 with schema validation, compound indexes, and replica-set transactions.

For full architectural diagrams and data flows, see [docs/SYSTEM_ARCHITECTURE.md](docs/SYSTEM_ARCHITECTURE.md).

---

## 6. Database Design Overview

The system defines six MongoDB collections (`users`, `groceryitems`, `inventories`, `shoppinglists`, `transactions`, `notifications`):

- **`users`:** User accounts with normalized unique emails and `bcryptjs`-hashed passwords (`select: false`).
- **`groceryitems`:** Shared product catalogue with 7 categories, 8 units, normalized tags, and unique sparse barcodes.
- **`inventories`:** User-owned stock records referencing `User` (`userId`) and `GroceryItem` (`productId`), enforcing a compound unique index on `{ userId, productId, expiryDate }`.
- **`transactions`:** Immutable audit records for stock movements (`ADD`, `RESTOCK`, `CONSUME`, `ADJUST`, `EXPIRED_REMOVAL`).
- **`notifications`:** Alert records (`LOW_STOCK`, `EXPIRING_SOON`, `EXPIRED`) with a partial unique index preventing duplicate active alerts per inventory item and alert type.
- **`shoppinglists`:** Specified in [docs/DATABASE_DESIGN.md](docs/DATABASE_DESIGN.md) for future backend persistence (currently previewed locally on the frontend).

---

## 7. Project Structure

```text
Smart Grocery List & Inventory Manager/
├── client/                     # React + Vite + Tailwind CSS v4 frontend
│   ├── src/
│   │   ├── components/         # Auth guards, common patterns (PaginationBar, etc.), UI primitives
│   │   ├── features/           # Domain modules (alerts, dashboard, grocery, inventory, shopping-list)
│   │   ├── layouts/            # AppLayout, Sidebar, MobileDrawer, TopHeader
│   │   ├── pages/              # Lazy-loaded route pages
│   │   ├── services/           # Axios client, API service wrappers, tokenStorage
│   │   ├── store/              # Redux Toolkit store and 6 feature slices
│   │   └── utils/              # cn, INR/en-IN formatters, pagination helpers
│   └── tests/                  # 8 Node test files (27 automated tests)
├── server/                     # Node.js + Express.js backend
│   ├── src/
│   │   ├── config/             # env validation, MongoDB connection, JWT config
│   │   ├── controllers/        # HTTP controllers
│   │   ├── middleware/         # JWT protect, express-validator rules, error handling
│   │   ├── models/             # Mongoose schemas (User, GroceryItem, Inventory, Transaction, Notification)
│   │   ├── routes/             # /api and /api/v1 routers
│   │   ├── services/           # inventoryQueryService, alertService, dashboardService
│   │   └── utils/              # AppError, asyncHandler, sendSuccess
│   └── tests/                  # 8 Node test files (19 automated tests)
├── docs/                       # Technical documentation (UPPERCASE .md)
├── images/                     # Portfolio screenshot collection and images/README.md
├── .env.example                # Safe environment variable template
├── .gitignore                  # Excludes dependencies, builds, .env*, and local-only files
├── LICENSE                     # MIT License
└── package.json                # Root orchestration scripts
```

See [docs/FOLDER_STRUCTURE.md](docs/FOLDER_STRUCTURE.md) for the complete layout.

---

## 8. Prerequisites

- **Node.js:** v20+ (tested on Node.js v22)
- **npm:** v10+
- **MongoDB Atlas:** A MongoDB Atlas cluster (replica set required for atomic inventory transactions)

---

## 9. Installation and Setup

1. **Clone the repository:**
   ```bash
   git clone <your-repository-url>
   cd "Smart Grocery List & Inventory Manager"
   ```
2. **Install all dependencies (root, client, and server):**
   ```bash
   npm run install:all
   ```

---

## 10. Environment Configuration

Copy `.env.example` to `.env` in the repository root and fill in your own local values:

```bash
cp .env.example .env
```

Required and supported variables (see [.env.example](.env.example)):

| Variable | Scope | Description |
| :--- | :--- | :--- |
| `NODE_ENV` | Server | `development`, `test`, or `production` |
| `PORT` | Server | HTTP port (default: `5000`) |
| `CLIENT_URL` | Server | Allowed CORS origin (e.g., `http://localhost:5173`) |
| `MONGO_URI` | Server | MongoDB Atlas connection string |
| `JWT_SECRET` | Server | Cryptographically strong secret (required in production) |
| `JWT_EXPIRES_IN` | Server | JWT lifetime (default: `1d`) |
| `VITE_API_BASE_URL` | Client | Optional API base URL (defaults to `/api` for Vite proxy) |

Never commit `.env` or real credentials. `.env` and all `.env.*` variants (except `.env.example`) are excluded by `.gitignore`.

---

## 11. Running the Application

- **Run both frontend and backend concurrently:**
  ```bash
  npm run dev
  ```
- **Run only the backend server (`http://localhost:5000`):**
  ```bash
  npm run dev:server
  ```
- **Run only the frontend dev server (`http://localhost:5173`):**
  ```bash
  npm run dev:client
  ```
- **Build the frontend for production (`client/dist/`):**
  ```bash
  npm run build
  ```

---

## 12. Automated Testing

The project uses Node.js's built-in `node:test` runner with in-memory Mongoose/session mocks and mocked Axios adapters, requiring zero external databases or browser automation:

- **Run all backend and frontend tests from the root:**
  ```bash
  npm test
  ```
- **Run backend tests only (`19/19` passing):**
  ```bash
  npm --prefix server test
  ```
- **Run frontend tests only (`27/27` passing):**
  ```bash
  npm --prefix client test
  ```

### Continuous Integration (GitHub Actions)

An automated CI workflow is configured in [`.github/workflows/ci.yml`](.github/workflows/ci.yml) to run on pushes and pull requests targeting `main` using Node.js 22 (`npm ci`, `npm test`, and `npm run build`). Workflow run results can be inspected under the **Actions** tab of the GitHub repository once published.

For full coverage details and limitations, see [docs/TESTING_DOCUMENTATION.md](docs/TESTING_DOCUMENTATION.md).

---

## 13. API Overview

All application endpoints are served under `/api/v1` (with `/api/health` and `/api/ready` for liveness and database readiness):

- **Authentication (`/api/v1/auth`):** `POST /register`, `POST /login`, `GET /me`
- **Grocery Catalogue (`/api/v1/grocery-items`):** `GET /`, `GET /:id`, `POST /`, `PATCH /:id`, `DELETE /:id`
- **Inventory & Transactions (`/api/v1/inventory`):** `GET /`, `GET /:id`, `POST /`, `PATCH /:id`, `DELETE /:id`, `GET /:id/transactions`, `POST /:id/transactions`
- **Alerts (`/api/v1/alerts`):** `GET /`, `GET /unread-count`, `PATCH /:id/read`, `PATCH /:id/dismiss`
- **Dashboard (`/api/v1/dashboard`):** `GET /summary`

See [docs/API_REFERENCE.md](docs/API_REFERENCE.md) for request/response contracts and query parameters.

---

## 14. Security Considerations

- Protective HTTP headers via `helmet()`.
- Origin-restricted CORS configured through validated `CLIENT_URL`.
- JSON payload limit (`100kb`) and centralized error handling that omits stack traces and database credentials in production.
- Password hashing with `bcryptjs` (12 salt rounds), `select: false`, and `toJSON` password stripping.
- Strict server-side ownership scoping (`userId: req.user.id`) derived exclusively from verified JWT tokens.
- Input validation via `express-validator` and regex escaping on search queries.

---

## 15. Current Limitations

- **Shopping Lists:** Implemented as a local-only Demo Preview in Redux; backend `shoppinglists` CRUD and database persistence are not yet implemented.
- **Single-Batch Inventory:** One `Inventory` record represents one `(userId, productId, expiryDate)` combination; multi-batch FIFO tracking is deferred.
- **Replica-Set Requirement:** Atomic stock transactions (`POST /api/v1/inventory/:id/transactions`) require a MongoDB replica set (such as MongoDB Atlas) and return `503` on standalone MongoDB instances.
- **DOM Testing:** Automated tests cover backend APIs, services, schemas, Redux slices, Axios services, and pure utilities; React component DOM rendering is verified manually in Chrome rather than via RTL/Vitest.

---

## 16. Future Improvements

- Backend persistence for `ShoppingList` CRUD and one-click transfer of purchased items into `Inventory`.
- Multi-batch inventory support with FIFO consumption suggestions.
- Camera barcode scanning and scheduled email/push expiry reminders.
- Multi-user household workspace sharing with role-based permissions.

---

## 17. Documentation Index

- [Project Overview](docs/PROJECT_OVERVIEW.md)
- [Project Roadmap](docs/PROJECT_ROADMAP.md)
- [System Architecture](docs/SYSTEM_ARCHITECTURE.md)
- [Database Design](docs/DATABASE_DESIGN.md)
- [API Reference](docs/API_REFERENCE.md)
- [Frontend Design System](docs/FRONTEND_DESIGN_SYSTEM.md)
- [Testing Documentation](docs/TESTING_DOCUMENTATION.md)
- [Technology Stack](docs/TECHNOLOGY_STACK.md)
- [Folder Structure](docs/FOLDER_STRUCTURE.md)
- [Screenshot Collection Guide](images/README.md)

---

## 18. License

This project is licensed under the **MIT License** - Copyright (c) 2026 Akash Das. See [LICENSE](LICENSE) for the full license text.

---

## 19. Author

**Akash Das**
