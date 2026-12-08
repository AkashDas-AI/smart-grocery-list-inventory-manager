# Folder Structure

> **Project:** Smart Grocery List & Inventory Manager
> **Author:** Akash Das
> **Last Updated:** 2026-12-08
> **Status:** Phase 1 – Task 1 Implemented

---

## 1. Overall Repository Structure

The repository uses a clean separation between the frontend (`client/`), backend (`server/`), and centralized technical documentation (`docs/`), coordinated by root-level configuration files.

```text
Smart Grocery List & Inventory Manager/
├── client/                         # Frontend React + Vite application
│   ├── public/                     # Static assets served directly by Vite
│   ├── src/
│   │   ├── assets/                 # Imported images and media assets
│   │   ├── components/             # Shared reusable React components (common/, ui/)
│   │   ├── features/               # Domain-grouped features (grocery, inventory, shopping-list, alerts, dashboard)
│   │   ├── hooks/                  # Shared custom React hooks
│   │   ├── layouts/                # Page layout wrappers
│   │   ├── pages/                  # Route-level page components
│   │   ├── services/               # Axios API client and endpoint service modules
│   │   ├── store/                  # Redux Toolkit store configuration
│   │   │   └── store.js            # Initial Redux store entry point
│   │   ├── utils/                  # Shared frontend helper functions
│   │   ├── App.jsx                 # Root React component and route composition
│   │   ├── index.css               # Global styles and Tailwind CSS v4 entry point
│   │   └── main.jsx                # React DOM mounting entry point with Redux & Router providers
│   ├── index.html                  # Vite HTML entry document
│   ├── package.json                # Frontend dependencies and scripts
│   └── vite.config.js              # Vite + React + Tailwind CSS configuration and API proxy
│
├── server/                         # Backend Node.js + Express.js API
│   ├── src/
│   │   ├── config/                 # Environment and database configuration
│   │   │   ├── database.js         # Mongoose connectDB, disconnectDB, and getConnectionState
│   │   │   └── env.js              # Centralized dotenv loading and env/MONGO_URI validation
│   │   ├── controllers/            # HTTP request/response handlers
│   │   │   └── healthController.js # Health check endpoint controller
│   │   ├── middleware/             # Auth, validation, and error middleware
│   │   │   └── errorMiddleware.js  # 404 notFoundHandler and centralized errorHandler
│   │   ├── models/                 # Mongoose schemas/models (Phase 4–9)
│   │   ├── routes/                 # Express route definitions
│   │   │   ├── v1/
│   │   │   │   └── index.js        # Versioned API router (/api/v1)
│   │   │   ├── healthRoutes.js     # Health route mapping
│   │   │   └── index.js            # Top-level /api router (/api/health & /api/v1)
│   │   ├── services/               # Business logic separated from HTTP layer
│   │   ├── utils/                  # Shared backend helper functions
│   │   │   ├── apiResponse.js      # Standardized sendSuccess response helper
│   │   │   └── AppError.js         # Operational AppError class and asyncHandler wrapper
│   │   ├── app.js                  # Express application setup (importable without listening)
│   │   └── server.js               # HTTP server startup, port binding, and shutdown handling
│   └── package.json                # Backend dependencies and scripts
│
├── docs/                           # Centralized technical documentation (UPPERCASE .md)
│   ├── DATABASE_DESIGN.md
│   ├── DOCUMENTATION_STANDARDS.md
│   ├── EXECUTION_LOG.md
│   ├── FOLDER_STRUCTURE.md
│   ├── PROJECT_OVERVIEW.md
│   ├── PROJECT_ROADMAP.md
│   ├── SYSTEM_ARCHITECTURE.md
│   └── TECHNOLOGY_STACK.md
│
├── .env.example                    # Safe environment variable template
├── .gitignore                      # Git exclusion rules
├── package.json                    # Root development scripts (dev, dev:client, dev:server, build)
└── README.md                       # Project introduction and setup guide
```

> [!NOTE]
> Empty feature/module subdirectories (such as `client/src/features/*` and `server/src/models/`) are part of the approved architectural layout and will receive implementation files in their respective phases without adding placeholder `.gitkeep` files.

---

## 2. Separation Between Frontend and Backend

- **`client/`** is an independent Vite + React SPA package with its own `package.json` and `node_modules/`. In development, Vite runs on port `5173` and proxies `/api` requests to `http://localhost:5000`.
- **`server/`** is an independent Node.js + Express.js API package with its own `package.json` and `node_modules/`, running on port `5000` (configurable via `PORT` in `.env`).
- Neither package imports files directly from the other; all communication occurs over HTTP/JSON.

---

## 3. Feature-Based Frontend Organization (`client/src/`)

- **`App.jsx` & `main.jsx`:** Mount the React tree wrapped in Redux `<Provider>` and React Router `<BrowserRouter>`, and define top-level routes.
- **`store/store.js`:** Central Redux Toolkit store; feature slices (auth, grocery, inventory, shopping-list, alerts, dashboard) will be registered here as each phase is built.
- **`features/`:** Domain-driven modules (`grocery/`, `inventory/`, `shopping-list/`, `alerts/`, `dashboard/`) will encapsulate domain-specific components, slices, and hooks.
- **`components/`:** Shared UI primitives (`ui/`) and cross-page components (`common/`).
- **`services/`:** Axios instance configuration and API service wrappers.
- **`pages/` & `layouts/`:** Route-level views and shared navigation shells.

---

## 4. Layered Backend Organization (`server/src/`)

- **`app.js` & `server.js`:** `app.js` creates and exports the Express application (`helmet()`, `cors()`, `express.json()`, `/api/health`, 404/error foundation) without binding a port so it can be imported independently for testing. `server.js` loads validated configuration from `config/env.js`, starts the HTTP listener, and handles startup errors and `SIGINT`/`SIGTERM` shutdown.
- **`routes/` → `controllers/` → `services/` → `models/`:** Enforces clean separation of concerns where routes map endpoints, controllers handle HTTP req/res, services encapsulate business logic, and models define Mongoose schemas.
- **`middleware/`:** Houses authentication, `express-validator` request validation, and error middleware.
- **`config/` & `utils/`:** Houses MongoDB connection setup and reusable helpers.

---

## 5. Support for the Approved Technology Stack

- **Vite + Tailwind CSS v4:** Configured via `@tailwindcss/vite` in `client/vite.config.js` and `@import "tailwindcss";` in `client/src/index.css`.
- **Redux Toolkit + React Router DOM:** Wired at the root in `client/src/main.jsx` and `client/src/App.jsx`.
- **Express + Helmet + CORS + dotenv:** Wired in `server/src/server.js` with ESM (`"type": "module"`).
- **Root Orchestration:** `concurrently` in the root `package.json` runs `dev:server` and `dev:client` together via `npm run dev`.
