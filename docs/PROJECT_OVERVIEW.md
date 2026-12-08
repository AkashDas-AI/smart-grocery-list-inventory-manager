# Project Overview — Smart Grocery List & Inventory Manager

> **Status:** Documentation Initialized (Pre-Implementation)
> **Project Author:** Akash Das
> **Last Updated:** 2026-12-08

---

## 1. Project Identity

| Attribute | Details |
| :--- | :--- |
| **Project Name** | Smart Grocery List & Inventory Manager |
| **Author** | Akash Das |
| **Application Type** | Full-Stack Web Application (MERN Architecture) |
| **Current Phase** | Pre-Phase 1 (Documentation Initialization) |

---

## 2. Purpose & Objectives

The **Smart Grocery List & Inventory Manager** is a full-stack web application designed to help individuals and households manage their grocery shopping lists alongside their home pantry/kitchen inventory in one unified system.

### Primary Objectives
1. **Prevent Food Waste:** Track item expiry dates and surface timely expiry alerts before items spoil.
2. **Avoid Duplicate Purchases & Stockouts:** Maintain real-time inventory quantities and trigger low-stock alerts when essentials run low.
3. **Streamline Shopping:** Centralize grocery items, categories, quantities, and stock statuses with fast search and filtering.
4. **Secure Personal Data:** Provide user authentication so each user manages their own private grocery list and inventory.

---

## 3. Problem Statement

Managing household groceries without a structured system commonly leads to:
- **Overbuying:** Purchasing items that are already in the pantry.
- **Forgotten Essentials:** Running out of staple items due to lack of low-stock visibility.
- **Food Spoilage:** Losing track of perishable items and their expiration dates.
- **Fragmented Tracking:** Relying on paper notes or disconnected apps that do not connect shopping needs with current inventory levels.

---

## 4. Target Users

- **Individuals & Young Professionals:** Looking for an easy way to track groceries, reduce waste, and budget better.
- **Families & Shared Households:** Needing a structured overview of pantry stock, low-quantity items, and upcoming expirations.
- **Meal Planners:** Users who want quick visibility into available ingredients before planning meals or shopping trips.

---

## 5. Core Features (Planned)

> [!NOTE]
> No application source code has been written yet. All features listed below are **planned** according to the approved 12-phase roadmap.

| Feature Area | Planned Capability | Target Phase |
| :--- | :--- | :--- |
| **User Authentication** | User registration, login, password hashing, token-based session management, and protected routes | Phase 5 |
| **Grocery Item CRUD** | Create, read, update, and delete grocery/inventory items with metadata (name, category, quantity, unit, expiry date, etc.) | Phase 6 |
| **Inventory Quantity Updates** | Increment, decrement, and adjust item quantities cleanly as items are consumed or restocked | Phase 7 |
| **Low-Stock & Expiry Alerts** | Automated detection and visual highlighting of items below minimum stock thresholds or nearing/past expiration | Phase 8 |
| **Dashboard & Filters** | Summary dashboard with metrics, search, category filtering, and stock/expiry status filters | Phase 9 |
| **Responsive UI** | Clean, accessible, responsive user interface with loading, error, and empty states | Phase 2 & 10 |

---

## 6. Requirements (Planned)

### Functional Requirements
- **FR-1:** Users must be able to register and log in securely to access their personal inventory.
- **FR-2:** Authenticated users must be able to add, view, edit, and delete grocery items.
- **FR-3:** Users must be able to update item quantities quickly (consume/restock actions).
- **FR-4:** The system must identify and highlight low-stock items based on defined thresholds.
- **FR-5:** The system must identify and highlight items that are expired or expiring soon.
- **FR-6:** Users must be able to search and filter items by name, category, stock status, and expiry status.
- **FR-7:** The dashboard must summarize key inventory metrics (e.g., total items, low-stock count, expiring soon count).

### Non-Functional Requirements
- **NFR-1 (Security):** Passwords must be hashed; API routes handling user data must be authenticated and authorized per user.
- **NFR-2 (Usability):** Intuitive, beginner-friendly UI with clear feedback for loading, empty, and error states.
- **NFR-3 (Responsiveness):** Usable across desktop, tablet, and mobile viewports.
- **NFR-4 (Maintainability):** Modular code structure with synchronized technical documentation in `docs/`.
- **NFR-5 (Reliability):** Consistent input validation on both client and server sides, with structured error responses.

---

## 7. Scope & Limitations

### Current Scope
- Single-user-per-account personal grocery list and inventory management.
- Web-based React + Vite frontend communicating with a Node.js/Express REST API and a six-collection MongoDB Atlas database (`users`, `groceryitems`, `inventories`, `shoppinglists`, `transactions`, `notifications`).
- Local development, automated testing (Vitest, React Testing Library, Supertest), GitHub repository delivery, and deployment readiness for Vercel (frontend) and Render (backend).

### Known Limitations (Current Stage)
- **Not Yet Implemented:** Application source code, dependencies, database connection, and tests do not exist yet.
- **Initial Inventory Assumption:** One `inventories` record represents one product and one expiry date; multiple expiry batches per product are a possible future enhancement, not part of the initial implementation.
- **Out of Scope (Unless Added Later):** Barcode scanning, external supermarket price APIs, receipt OCR, and real-time multi-user household sharing are not part of the current 12-phase roadmap.

---

## 8. Confirmed Decisions vs. Planned Implementation

| Item | Status | Notes |
| :--- | :--- | :--- |
| Project Name & Author (`Akash Das`) | **Confirmed** | Defined at project initialization |
| 12-Phase Development Roadmap | **Confirmed** | Approved roadmap governing all development phases |
| Documentation System in `docs/` | **Confirmed** | Initialized on 2026-12-08 |
| Officially Approved Technology Stack | **Confirmed** | React, Vite, Tailwind CSS, React Router DOM, Redux Toolkit, Axios, Lucide React, Recharts; Node.js, Express.js, Mongoose, MongoDB Atlas, JWT, bcryptjs, express-validator, Helmet, CORS; Vitest, React Testing Library, Supertest; Git, GitHub, Vercel, Render |
| Six-Collection Database Architecture | **Confirmed** | `users`, `groceryitems`, `inventories`, `shoppinglists`, `transactions`, `notifications` |
| Implementation-Level Configurations | **To Be Finalized** | Exact folder layout, route prefixes, JWT expiry, and deployment env settings finalized in Phases 1–12 |
| Source Code & Tests | **Not Started** | Will be implemented sequentially starting in Phase 1 |
