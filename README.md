# Smart Grocery List & Inventory Manager

**Author:** Akash Das  
**Architecture:** MERN Stack (MongoDB Atlas, Express.js, React, Node.js)  
**Current Status:** Phase 1 – Project Setup (Task 1: Folder Structure & Initial Application Foundation)

---

## Overview

The **Smart Grocery List & Inventory Manager** is a full-stack web application designed to help individuals and households manage grocery shopping lists alongside home pantry inventory, track stock movements, and monitor low-stock and expiry alerts.

> [!NOTE]
> The project is currently in **Phase 1 (Project Setup)**. Only the foundational folder structure, package manifests, minimal React + Vite frontend shell, and minimal Express health-check API have been implemented so far. Database models, authentication, and feature modules will be built in subsequent phases.

---

## Approved Technology Stack

- **Frontend:** React, Vite, Tailwind CSS, React Router DOM, Redux Toolkit, Axios, Lucide React, Recharts
- **Backend:** Node.js, Express.js, Mongoose, MongoDB Atlas, JWT, bcryptjs, express-validator, Helmet, CORS
- **Testing:** Vitest, React Testing Library, Supertest
- **Development & Deployment:** Git, GitHub, Vercel (Frontend), Render (Backend)

---

## High-Level Folder Structure

```text
Smart Grocery List & Inventory Manager/
├── client/                 # React + Vite + Tailwind CSS frontend
│   ├── public/             # Static public assets
│   └── src/                # Frontend source code (store, App.jsx, main.jsx, index.css, feature folders)
├── server/                 # Node.js + Express.js backend
│   └── src/                # Backend source code (server.js, config, controllers, middleware, models, routes, services, utils)
├── docs/                   # Centralized technical documentation (UPPERCASE .md files)
├── .env.example            # Safe environment variable template
├── .gitignore              # Git ignore rules
└── package.json            # Root scripts (dev, dev:client, dev:server, build)
```

---

## Initial Setup Instructions

1. **Install dependencies** (root, client, and server):
   ```bash
   npm run install:all
   ```
2. **Configure environment variables:**
   Copy `.env.example` to `.env` in the repository root and adjust values if needed:
   ```bash
   cp .env.example .env
   ```

---

## Development Commands

- `npm run dev` — Start both the backend (`server`) and frontend (`client`) concurrently.
- `npm run dev:client` — Start only the React + Vite frontend dev server (`http://localhost:5173`).
- `npm run dev:server` — Start only the Express backend server (`http://localhost:5000`).
- `npm run build` — Run the frontend production build (`vite build`).

### Health Check Endpoint

Once the backend is running:
- `GET http://localhost:5000/api/health` returns:
  ```json
  {
    "success": true,
    "message": "Smart Grocery List API is running"
  }
  ```

---

## Technical Documentation

All project documentation is maintained inside [`docs/`](docs/):

- [Project Overview](docs/PROJECT_OVERVIEW.md)
- [Project Roadmap (12 Phases)](docs/PROJECT_ROADMAP.md)
- [Folder Structure](docs/FOLDER_STRUCTURE.md)
- [Technology Stack](docs/TECHNOLOGY_STACK.md)
- [System Architecture](docs/SYSTEM_ARCHITECTURE.md)
- [Database Design](docs/DATABASE_DESIGN.md)
- [Documentation Standards](docs/DOCUMENTATION_STANDARDS.md)
- [Execution Log](docs/EXECUTION_LOG.md)
