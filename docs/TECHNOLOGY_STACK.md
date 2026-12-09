# Technology Stack

> **Project:** Smart Grocery List & Inventory Manager  
> **Author:** Akash Das  
> **Last Updated:** 2026-12-09  
> **Status:** Implemented & Verified (Phases 1–11)

---

## 1. Frontend (`client/package.json`)

| Technology | Version | Role in Application |
| :--- | :--- | :--- |
| **React** | `^19.0.0` | Component-based UI library with lazy-loaded route splitting |
| **Vite** | `^6.2.0` | Development server (port `5173`, `/api` proxy to `:5000`) and production bundler |
| **Tailwind CSS** | `^4.0.9` | Utility-first styling with `@tailwindcss/vite` and `@theme` design tokens |
| **React Router DOM** | `^7.2.0` | Client-side routing, `ProtectedRoute` / `GuestOnlyRoute`, and `useSearchParams` URL filter sync |
| **Redux Toolkit & React Redux** | `^2.6.0` / `^9.2.0` | Global state management (`auth`, `grocery`, `inventory`, `alerts`, `dashboard`, `shoppingList`) |
| **Axios** | `^1.8.0` | Centralized HTTP client (`apiClient`) with Bearer token injection and 401 unauthorized handling |
| **Lucide React** | `^0.475.0` | Consistent accessible SVG iconography (`IndianRupee`, category/alert/action icons) |
| **Recharts** | `^2.15.1` | Responsive dashboard bar chart (`CategoryOverviewChart`) |

---

## 2. Backend (`server/package.json`)

| Technology | Version | Role in Application |
| :--- | :--- | :--- |
| **Node.js** | ESM (`>=20` / `v22`) | Backend runtime with native ES Modules and built-in `node:test` runner |
| **Express.js** | `^4.21.2` | REST API framework with modular `/api` and `/api/v1` routing |
| **Mongoose** | `^9.13.3` | MongoDB ODM for schemas, validation, unique/compound indexes, and atomic sessions |
| **MongoDB Atlas** | Cloud | Managed NoSQL database (`smart_grocery_manager`) with replica-set transaction support |
| **jsonwebtoken (JWT)** | `^9.0.3` | Stateless Bearer token signing and verification |
| **bcryptjs** | `^3.0.3` | Adaptive password hashing (`12` salt rounds) |
| **express-validator** | `^7.3.2` | Declarative request body, param, and query validation middleware |
| **Helmet** | `^8.0.0` | Security HTTP headers |
| **CORS** | `^2.8.5` | Origin-restricted Cross-Origin Resource Sharing configured via `CLIENT_URL` |
| **dotenv** | `^16.4.7` | Environment variable loading from root `.env` |
| **nodemon** | `^3.1.9` | Development auto-reload server watcher |

---

## 3. Testing, Tooling & Deployment Targets

| Tool / Platform | Role |
| :--- | :--- |
| **Node.js `node:test` & `node:assert/strict`** | Zero-dependency unit and integration testing (`46/46` tests across `server/tests/` and `client/tests/`) |
| **concurrently** (`^9.1.2`) | Root `npm run dev` orchestration for client + server |
| **Git & GitHub** | Version control and source repository hosting |
| **Vercel & Render** | Target production hosting platforms for the React/Vite frontend and Express API |
