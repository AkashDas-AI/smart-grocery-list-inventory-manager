# API Reference

> **Project:** Smart Grocery List & Inventory Manager  
> **Base Prefix:** `/api` (Versioned API: `/api/v1`)  
> **Response Envelope:** `{ "success": boolean, "message": string, "data"?: object, "errors"?: array }`

---

## 1. Authentication & Security Model

- Protected routes require `Authorization: Bearer <jwt>` (verified by `authMiddleware.js`).
- All user-owned resources (`inventory`, `transactions`, `alerts`, `dashboard`) derive `userId` strictly from `req.user.id` (never from `req.body` or query params).
- `GroceryItem` is a shared catalogue accessible to any authenticated user, protected against deletion if referenced by any `Inventory` record.

---

## 2. Health & Readiness

| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` (and `/api/v1/health`) | Public | Service liveness check (`status`, `environment`, `uptime`) |
| `GET` | `/api/ready` (and `/api/v1/ready`) | Public | Database readiness check (`ready` vs `503` if MongoDB disconnected) |

---

## 3. Authentication (`/api/v1/auth`)

| Method | Endpoint | Auth | Request / Behavior |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Public | `{ name, email, password }` → `201` `{ user: { id, name, email }, token }`; `409` on duplicate email |
| `POST` | `/api/v1/auth/login` | Public | `{ email, password }` → `200` `{ user, token }`; `401` on invalid credentials |
| `GET` | `/api/v1/auth/me` | Bearer | Returns `200` `{ user: { id, name, email } }` for the current token |

---

## 4. Grocery Catalogue (`/api/v1/grocery-items`)

| Method | Endpoint | Auth | Purpose & Key Parameters |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/grocery-items` | Bearer | Paginated list (`page`, `limit`, `search`, `category`) matching name, genericName, tags, or barcode |
| `GET` | `/api/v1/grocery-items/:id` | Bearer | Fetch single product (`404` if not found) |
| `POST` | `/api/v1/grocery-items` | Bearer | Create product (`name`, `genericName`, `category`, `tags`, `unit`, `averageShelfLifeDays`, `barcode`); `409` on duplicate barcode |
| `PATCH` | `/api/v1/grocery-items/:id` | Bearer | Partial update of allowed catalogue fields (`404` if missing, `409` on duplicate barcode) |
| `DELETE` | `/api/v1/grocery-items/:id` | Bearer | Delete product; returns `409` if still referenced by any `Inventory` record |

---

## 5. Inventory & Transactions (`/api/v1/inventory`)

| Method | Endpoint | Auth | Purpose & Key Parameters |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/inventory` | Bearer | Unified user-scoped query engine: `page`, `limit`, `search`, `location`, `category`, `tags`, `alert` (`lowStock`/`expiringSoon`/`expired`), `preset` (`lowStock`, `expiringSoon`, `highValuePerishables`, `cookTonight`), `sort` (`expiryAsc`, `expiryDesc`, `quantityAsc`, `quantityDesc`, `priceDesc`, `updatedDesc`); returns `items`, `pagination`, `summary` |
| `GET` | `/api/v1/inventory/:id` | Bearer | Fetch user-owned inventory record (`404` if missing or owned by another user) |
| `POST` | `/api/v1/inventory` | Bearer | Create inventory record (`productId`, `quantity`, `minimumStock`, `storageLocation`, `purchasePrice`, `expiryDate`); syncs alerts post-commit |
| `PATCH` | `/api/v1/inventory/:id` | Bearer | Update metadata/thresholds (`minimumStock`, `storageLocation`, `purchasePrice`, `expiryDate`); syncs alerts post-commit |
| `DELETE` | `/api/v1/inventory/:id` | Bearer | Delete inventory record and clean up associated notifications |
| `GET` | `/api/v1/inventory/:id/transactions` | Bearer | Paginated stock movement audit history for `:id` |
| `POST` | `/api/v1/inventory/:id/transactions` | Bearer | Atomic Mongoose session movement (`ADD`, `RESTOCK`, `CONSUME`, `ADJUST`, `EXPIRED_REMOVAL`); prevents negative stock and syncs alerts post-commit |

---

## 6. Alerts (`/api/v1/alerts`)

| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/alerts` | Bearer | Paginated active alerts (`page`, `limit`, `type`, `isRead`) for `req.user.id` |
| `GET` | `/api/v1/alerts/unread-count` | Bearer | Returns `{ unreadCount, activeCount }` for header/sidebar badges |
| `PATCH` | `/api/v1/alerts/:id/read` | Bearer | Marks user-owned notification as read (`isRead: true`) |
| `PATCH` | `/api/v1/alerts/:id/dismiss` | Bearer | Dismisses user-owned notification (`isDismissed: true`, `isActive: false`) |

---

## 7. Dashboard (`/api/v1/dashboard`)

| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/dashboard/summary` | Bearer | User-scoped aggregation returning `summary` counts, `categoryDistribution`, `storageDistribution`, `expiringItems`, `lowStockItems`, and `recentActivity` |
