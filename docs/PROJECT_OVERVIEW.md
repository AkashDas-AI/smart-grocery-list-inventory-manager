# Project Overview — Smart Grocery List & Inventory Manager

> **Status:** Implemented & Verified (Phases 1–11 Completed)  
> **Project Author:** Akash Das  
> **Last Updated:** 2026-12-09

---

## 1. Project Identity

| Attribute | Details |
| :--- | :--- |
| **Project Name** | Smart Grocery List & Inventory Manager |
| **Author** | Akash Das |
| **Application Type** | Full-Stack Web Application (MERN Architecture) |
| **Frontend Stack** | React 19, Vite 6, Tailwind CSS v4, Redux Toolkit, React Router DOM, Axios, Lucide React, Recharts |
| **Backend Stack** | Node.js, Express.js, Mongoose 9, MongoDB Atlas, JWT, bcryptjs, express-validator, Helmet, CORS |

---

## 2. Purpose & Objectives

The **Smart Grocery List & Inventory Manager** is a full-stack web application designed to help individuals and households manage their pantry/kitchen inventory, track stock movements, surface automated low-stock and expiry alerts, and plan grocery shopping in one unified workspace.

### Primary Objectives
1. **Prevent Food Waste:** Track item expiry dates and surface timely `EXPIRING_SOON` and `EXPIRED` alerts before items spoil.
2. **Avoid Duplicate Purchases & Stockouts:** Maintain real-time inventory quantities and trigger `LOW_STOCK` alerts when stock falls at or below minimum thresholds.
3. **Separate Shared Products from Personal Stock:** Maintain a reusable `GroceryItem` catalogue distinct from user-owned `Inventory` records.
4. **Secure Personal Data:** Authenticate users with JWT + `bcryptjs` and isolate inventory, transactions, alerts, and dashboard analytics per `userId`.

---

## 3. Implemented Features

| Feature Area | Implemented Capabilities |
| :--- | :--- |
| **User Authentication** | Registration, login, `bcryptjs` (12 salt rounds) hashing, JWT Bearer auth, `sessionStorage` token persistence, session restoration (`/api/v1/auth/me`), and protected/guest-only routes |
| **Grocery Catalogue** | Shared reusable product definitions (`name`, `genericName`, `category`, `tags`, `unit`, `averageShelfLifeDays`, `barcode`), 7 categories, 8 units, server-side search/category filter/pagination, and referential delete guard |
| **Inventory & Transactions** | User-scoped pantry stock (`quantity`, `minimumStock`, `storageLocation`, `purchasePrice` in INR, `expiryDate`), atomic movement history (`ADD`, `RESTOCK`, `CONSUME`, `ADJUST`, `EXPIRED_REMOVAL`) via Mongoose sessions, and insufficient-stock protection |
| **Low-Stock & Expiry Alerts** | Automated post-mutation `LOW_STOCK`, `EXPIRING_SOON` (UTC today + 3 days), and `EXPIRED` notification generation, duplicate prevention, auto-resolution/reopening, unread counts, and mark-as-read/dismiss actions |
| **Dashboard & Smart Filters** | Live user-scoped summary metrics, category distribution bar chart (Recharts), expiring/low-stock/recent-activity cards, URL-synchronized inventory search/filters/sorting, and smart presets (`lowStock`, `expiringSoon`, `highValuePerishables`, `cookTonight`) |
| **Shopping Lists (Demo Preview)** | Responsive shopping-list overview and interactive item checkoff preview (local Redux state; backend persistence reserved for future expansion) |
| **INR Localization & Polish** | Consistent Indian Rupee (`₹`, `en-IN`) currency formatting, `en-IN` date/time formatting, shared `PaginationBar`, accessible `Modal` / `MobileDrawer` focus trapping, and `role="status"` / `aria-live="polite"` feedback |

---

## 4. Scope & Current Limitations

- **Single-Batch Inventory Assumption:** One `Inventory` document represents one `userId` + `productId` + `expiryDate` combination (multiple expiry batches per product can be added in a future release).
- **Shopping Lists:** Currently operates as a local-only **Demo Preview** in Redux; backend `ShoppingList` persistence endpoints are deferred beyond the initial 12-phase scope.
- **Automated Testing:** Uses zero-dependency `node:test` (`46/46` tests passing across backend and frontend) paired with manual Chrome verification rather than RTL/Vitest DOM testing.
