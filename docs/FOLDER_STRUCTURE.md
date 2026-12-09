# Folder Structure

> **Project:** Smart Grocery List & Inventory Manager  
> **Author:** Akash Das  
> **Last Updated:** 2026-12-09  
> **Status:** Phases 1–11 Implemented

---

## 1. Repository Layout

```text
Smart Grocery List & Inventory Manager/
├── client/                                 # React + Vite frontend package
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/                       # ProtectedRoute, GuestOnlyRoute
│   │   │   ├── common/                     # PageHeader, SectionContainer, EmptyState, LoadingState, ErrorState, PaginationBar
│   │   │   └── ui/                         # Badge, Button, Card, Input, Modal, Select, Spinner
│   │   ├── features/
│   │   │   ├── alerts/                     # AlertFilterBar, AlertList, AlertsSummaryStrip, constants
│   │   │   ├── dashboard/                  # SummaryCards, CategoryOverviewChart, ExpiringSoonCard, LowStockCard, RecentActivityCard
│   │   │   ├── grocery/                    # ProductCatalogueList, ProductFormModal, DeleteProductModal, constants
│   │   │   ├── inventory/                  # InventoryFilterBar, InventoryList, InventoryFormModal, QuantityOperationModal, InventoryDetailModal, DeleteInventoryModal, utils/filterParams
│   │   │   └── shopping-list/              # ShoppingListSummary, ShoppingListCards, ShoppingListDetail, AddShoppingListModal (Demo Preview)
│   │   ├── layouts/                        # AppLayout, Sidebar, MobileDrawer, TopHeader, navConfig
│   │   ├── pages/                          # DashboardPage, GroceryCataloguePage, InventoryPage, ShoppingListsPage, AlertsPage, LoginPage, RegisterPage, NotFoundPage, DesignSystemPreview
│   │   ├── services/                       # apiClient, authService, groceryService, inventoryService, alertService, dashboardService, tokenStorage
│   │   ├── store/
│   │   │   ├── store.js                    # Redux Toolkit store (6 slices)
│   │   │   └── slices/                     # authSlice, grocerySlice, inventorySlice, alertsSlice, dashboardSlice, shoppingListSlice
│   │   ├── utils/                          # cn.js, formatters.js (INR & en-IN dates), pagination.js
│   │   ├── App.jsx                         # Lazy-loaded routes & session restore
│   │   ├── index.css                       # Tailwind CSS v4 @theme design tokens
│   │   └── main.jsx                        # Provider + BrowserRouter entry
│   ├── tests/                              # 8 Node test files (27 tests)
│   ├── package.json
│   └── vite.config.js                      # Vite + Tailwind v4 + /api proxy
│
├── server/                                 # Node.js + Express backend package
│   ├── src/
│   │   ├── config/                         # env.js, database.js, auth.js
│   │   ├── controllers/                    # healthController, authController, groceryController, inventoryController, alertController, dashboardController
│   │   ├── middleware/                     # authMiddleware, errorMiddleware, validateRequest, *Validators.js
│   │   ├── models/                         # User, GroceryItem, Inventory, Transaction, Notification
│   │   ├── routes/
│   │   │   ├── index.js                    # /api router (/health, /ready, /v1)
│   │   │   └── v1/index.js                 # /api/v1 router (auth, grocery-items, inventory, alerts, dashboard)
│   │   ├── services/                       # inventoryQueryService, alertService, dashboardService
│   │   ├── utils/                          # apiResponse.js (sendSuccess), AppError.js (AppError, asyncHandler)
│   │   ├── app.js                          # Express app factory (importable without listening)
│   │   └── server.js                       # DB connection, port binding, graceful shutdown
│   ├── tests/                              # 8 Node test files (19 tests)
│   └── package.json
│
├── docs/                                   # Technical documentation (UPPERCASE .md)
├── .env.example                            # Environment variable template (placeholders only)
├── .gitignore                              # Excludes node_modules, dist, .env, and personal prep notes
├── package.json                            # Root scripts (dev, build, test, install:all)
└── README.md
```

---

## 2. Key Architectural Boundaries

- **Frontend / Backend Decoupling:** `client/` and `server/` are independent ESM packages communicating exclusively via HTTP/JSON (`/api/*`). In development, Vite proxies `/api` requests to `http://localhost:5000`.
- **Layered Backend (`routes` → `middleware` → `controllers` → `services` → `models`):** Business logic (filtering/presets, atomic transactions, alert evaluation, dashboard aggregation) resides in `services/` and `controllers/`, isolated from Express startup (`server.js`).
- **Domain-Grouped Frontend (`features/` + `store/slices/` + `services/`):** Reusable UI primitives live in `components/ui/` and `components/common/`, while domain views and API calls live in `features/` and `services/`.
