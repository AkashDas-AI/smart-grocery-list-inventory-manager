# Documentation Standards & Maintenance Policy

> **Project:** Smart Grocery List & Inventory Manager
> **Author:** Akash Das
> **Last Updated:** 2026-12-08

---

## 1. File Naming & Location Rules

- All technical documentation must live inside the `docs/` directory at the repository root.
- Every documentation file must use **UPPERCASE** descriptive filenames separated by underscores, with a `.md` extension (e.g., `PROJECT_OVERVIEW.md`, `API_DOCUMENTATION.md`).
- **Prohibited:** Numerical prefixes, sequence numbers, or versioned filenames (e.g., `01_OVERVIEW.md`, `PHASE_1.md`, `DOC_FINAL_2.md`).
- Do not create empty placeholder files; every file in `docs/` must contain meaningful, current information.

---

## 2. Source-of-Truth & Accuracy Policy

- **Source Code is Authority:** Documentation must never describe unimplemented features as if they already exist.
- **Distinguish Planned vs. Implemented:** Clearly label planned designs until they are implemented and verified.
- **Continuous Updates:** Whenever code, schemas, endpoints, dependencies, or tests change, update the affected `docs/` files in the same task.
- **Security:** Never record real passwords, secret keys, JWT secrets, access tokens, or database connection credentials in any documentation file.

---

## 3. Initial & Planned Document Map

| Document | Status | Purpose |
| :--- | :--- | :--- |
| `PROJECT_OVERVIEW.md` | **Created** | Purpose, objectives, scope, requirements, and confirmed vs. planned summary |
| `PROJECT_ROADMAP.md` | **Created** | 12-phase development roadmap, dependencies, and acceptance criteria |
| `TECHNOLOGY_STACK.md` | **Created** | Confirmed and planned technologies, rationale, and dependency tracking |
| `SYSTEM_ARCHITECTURE.md` | **Created** | High-level architecture, request lifecycle, and module integration |
| `DATABASE_DESIGN.md` | **Created** | Six-collection MongoDB Atlas design, planned schemas, relationships, and indexes |
| `FOLDER_STRUCTURE.md` | **Created** | Repository directory layout, module responsibilities, and frontend/backend separation |
| `FRONTEND_DESIGN_SYSTEM.md` | **Created** | Frontend design tokens, palette, typography, shared UI components, and accessibility conventions |
| `DOCUMENTATION_STANDARDS.md` | **Created** | Naming conventions, maintenance rules, and document index |
| `EXECUTION_LOG.md` | **Created** | Chronological log of all implementation phases, changes, and validations |
| `FRONTEND_ARCHITECTURE.md` | *Planned (Phase 2)* | React structure, routing, state management, and UI components |
| `BACKEND_ARCHITECTURE.md` | *Planned (Phase 3)* | Express server structure, controllers, services, and middleware |
| `API_DOCUMENTATION.md` | *Planned (Phase 3+)* | Centralized REST endpoint reference |
| `AUTHENTICATION_WORKFLOW.md` | *Planned (Phase 5)* | Registration, login, JWT flow, and protected route behavior |
| `SECURITY_DOCUMENTATION.md` | *Planned (Phase 5+)* | Auth, hashing, CORS, input validation, and environment security |
| `MODULE_DOCUMENTATION.md` | *Planned (Phase 6+)* | Deep-dive per feature module (CRUD, quantities, alerts, filters) |
| `TESTING_DOCUMENTATION.md` | *Planned (Phase 11)* | Test strategy, executed commands, actual results, and bug fixes |
| `DEPLOYMENT_GUIDE.md` | *Planned (Phase 12)* | Local setup, environment config, build, and deployment steps |
| `CHANGELOG.md` | *Planned (Phase 1+)* | Release/milestone change summary |
