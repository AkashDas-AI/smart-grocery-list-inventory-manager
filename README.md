# Smart Grocery List & Inventory Manager

**Author:** Akash Das  
**Architecture:** MERN Stack (MongoDB Atlas, Express.js, React, Node.js)  
**Current Status:** Phases 1–11 Completed (Pre-Phase 12 Local Preparation Complete; Phase 12 GitHub Publication Not Started)

---

## Overview

The **Smart Grocery List & Inventory Manager** is a full-stack web application designed to help individuals and households manage pantry inventory alongside reusable grocery catalogue items, track atomic stock movements, and monitor automated low-stock and expiry alerts.

---

## Implemented Technology Stack

- **Frontend:** React 19, Vite 6, Tailwind CSS v4, React Router DOM v7, Redux Toolkit, Axios, Lucide React, Recharts
- **Backend:** Node.js (ESM), Express.js, Mongoose 9, MongoDB Atlas, JWT (`jsonwebtoken`), `bcryptjs`, `express-validator`, Helmet, CORS
- **Testing:** Built-in Node.js test runner (`node:test`, `node:assert/strict`)
- **Development & Target Hosting:** Git, GitHub, Vercel (Frontend), Render (Backend)

---

## High-Level Folder Structure

```text
Smart Grocery List & Inventory Manager/
├── client/                 # React + Vite + Tailwind CSS v4 frontend
│   ├── public/             # Static public assets
│   ├── src/                # Components, features, layouts, pages, services, Redux store, utils
│   └── tests/              # Frontend unit and integration tests (27 tests)
├── server/                 # Node.js + Express.js backend
│   ├── src/                # Config, controllers, middleware, models, routes, services, utils
│   └── tests/              # Backend unit and API tests (19 tests)
├── docs/                   # Centralized technical documentation (UPPERCASE .md files)
├── images/                 # Portfolio screenshot collection (11 PNGs + README.md)
├── .env.example            # Safe environment variable template
├── .gitignore              # Git ignore rules
└── package.json            # Root scripts (dev, dev:client, dev:server, build, test, install:all)
```

---

## Local Setup Instructions

1. **Install dependencies** (root, client, and server):
   ```bash
   npm run install:all
   ```
2. **Configure environment variables:**
   Copy `.env.example` to `.env` in the repository root and configure your values (`MONGO_URI`, `JWT_SECRET`, etc.):
   ```bash
   cp .env.example .env
   ```

---

## Development, Test & Build Commands

- `npm run dev` — Start both the backend (`server`) and frontend (`client`) concurrently.
- `npm run dev:client` — Start only the React + Vite frontend dev server (`http://localhost:5173`).
- `npm run dev:server` — Start only the Express backend server (`http://localhost:5000`).
- `npm test` — Run both backend (`19/19`) and frontend (`27/27`) automated test suites (`46/46`).
- `npm run build` — Run the frontend production build (`vite build`).

### Health & Readiness Endpoints

- `GET http://localhost:5000/api/health` — Service liveness status.
- `GET http://localhost:5000/api/ready` — Database connection readiness check.

---

## Technical Documentation

All project documentation is maintained inside [`docs/`](docs/):

- [Project Overview](docs/PROJECT_OVERVIEW.md)
- [Project Roadmap (12 Phases)](docs/PROJECT_ROADMAP.md)
- [Folder Structure](docs/FOLDER_STRUCTURE.md)
- [Technology Stack](docs/TECHNOLOGY_STACK.md)
- [System Architecture](docs/SYSTEM_ARCHITECTURE.md)
- [Database Design](docs/DATABASE_DESIGN.md)
- [API Reference](docs/API_REFERENCE.md)
- [Frontend Design System](docs/FRONTEND_DESIGN_SYSTEM.md)
- [Testing Documentation](docs/TESTING_DOCUMENTATION.md)
- [Documentation Standards](docs/DOCUMENTATION_STANDARDS.md)
- [Execution Log](docs/EXECUTION_LOG.md)
