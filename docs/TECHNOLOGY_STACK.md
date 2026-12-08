# Technology Stack

> **Project:** Smart Grocery List & Inventory Manager
> **Author:** Akash Das
> **Last Updated:** 2026-12-08
> **Status:** Officially Approved Stack (Pre-Installation / Pre-Implementation)

---

## 1. Officially Approved Technology Stack

All technologies listed below are **officially approved** for this project. No dependencies have been installed yet, as implementation begins in Phase 1.

### Frontend
| Technology | Status | Role in Application |
| :--- | :--- | :--- |
| **React** | **Approved** | Component-based UI library for building interactive views and reusable components |
| **Vite** | **Approved** | Fast development server and modern production bundler |
| **Tailwind CSS** | **Approved** | Utility-first CSS framework for responsive, consistent styling |
| **React Router DOM** | **Approved** | Client-side routing and protected route navigation |
| **Redux Toolkit** | **Approved** | Centralized global state management (auth, inventory, lists, filters, alerts) |
| **Axios** | **Approved** | HTTP client for communicating with the backend REST API and intercepting auth tokens |
| **Lucide React** | **Approved** | Lightweight, consistent icon set for UI controls, categories, and alert badges |
| **Recharts** | **Approved** | Data visualization library for dashboard charts and inventory analytics |

### Backend
| Technology | Status | Role in Application |
| :--- | :--- | :--- |
| **Node.js** | **Approved** | JavaScript runtime environment for the backend server |
| **Express.js** | **Approved** | Web framework for RESTful routing, controllers, and middleware pipelines |
| **Mongoose** | **Approved** | MongoDB ODM for schema definitions, validation, references, and indexes |
| **MongoDB Atlas** | **Approved** | Cloud-hosted NoSQL database hosting the six application collections |
| **JWT** | **Approved** | JSON Web Tokens for stateless API authentication |
| **bcryptjs** | **Approved** | Password hashing library for securing user credentials |
| **express-validator** | **Approved** | Request body, query, and parameter validation middleware |
| **Helmet** | **Approved** | Express security middleware setting protective HTTP headers |
| **CORS** | **Approved** | Cross-Origin Resource Sharing middleware controlling frontend-backend access |

### Testing
| Technology | Status | Role in Application |
| :--- | :--- | :--- |
| **Vitest** | **Approved** | Fast unit and integration test runner |
| **React Testing Library** | **Approved** | Component and DOM behavior testing for React views |
| **Supertest** | **Approved** | HTTP assertion library for testing Express API endpoints |

### Development & Deployment
| Technology | Status | Role in Application |
| :--- | :--- | :--- |
| **Git** | **Approved** | Local version control and commit history management |
| **GitHub** | **Approved** | Remote repository hosting and project delivery (Phase 12) |
| **Vercel** | **Approved** | Frontend hosting and deployment platform for the React/Vite app |
| **Render** | **Approved** | Backend hosting and deployment platform for the Node.js/Express API |

---

## 2. Approved Choices vs. Implementation-Level Configurations (To Be Finalized)

While the technology stack above is **officially approved and fixed**, specific **implementation-level configuration decisions** will be finalized during Phases 1–12 and documented as they are implemented:

- **Phase 1–2 (Setup & Frontend):** Exact directory structure (`client/` and `server/`), Vite proxy/environment variable conventions, Tailwind theme tokens, and Redux store slice organization.
- **Phase 3–5 (Backend, DB & Auth):** Express route prefixing (e.g., `/api/v1/...`), JWT expiration window and storage mechanism, Mongoose connection pool/retry options, and CORS origin whitelist configuration.
- **Phase 11–12 (Testing & Deployment):** Vitest/Supertest test database configuration, Vercel build settings, and Render start/environment configuration.

---

## 3. Dependency Tracking

### Phase 1 Foundation Dependencies (Declared & Installed)

#### Root (`package.json`)
- `concurrently` (`^9.1.2`, devDependency) — Runs frontend and backend dev servers together

#### Frontend (`client/package.json`)
- `react` (`^19.0.0`) & `react-dom` (`^19.0.0`)
- `react-router-dom` (`^7.2.0`)
- `@reduxjs/toolkit` (`^2.6.0`) & `react-redux` (`^9.2.0`)
- `axios` (`^1.8.0`)
- `lucide-react` (`^0.475.0`)
- `recharts` (`^2.15.1`)
- `vite` (`^6.2.0`, devDependency) & `@vitejs/plugin-react` (`^4.3.4`, devDependency)
- `tailwindcss` (`^4.0.9`, devDependency) & `@tailwindcss/vite` (`^4.0.9`, devDependency)

#### Backend (`server/package.json`)
- `express` (`^4.21.2`)
- `mongoose` (`^9.13.3`) — Installed in Phase 4 Task 1
- `jsonwebtoken` (`^9.0.3`) — Installed in Phase 5 Task 1
- `bcryptjs` (`^3.0.3`) — Installed in Phase 5 Task 1
- `express-validator` (`^7.3.2`) — Installed in Phase 5 Task 2
- `cors` (`^2.8.5`)
- `dotenv` (`^16.4.7`)
- `helmet` (`^8.0.0`)
- `nodemon` (`^3.1.9`, devDependency)

### Deferred Dependencies (Future Phases)
- **Phase 11 (Testing):** `vitest`, `@testing-library/react`, `supertest`
