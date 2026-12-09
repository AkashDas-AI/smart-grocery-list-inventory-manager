# Database Design

> **Project:** Smart Grocery List & Inventory Manager
> **Author:** Akash Das
> **Database Engine:** MongoDB Atlas (with Mongoose ODM)
> **Last Updated:** 2026-12-08
> **Status:** Approved Architecture / Planned Schema Implementation (To be implemented in Phases 4–9)

---

## 1. Database Overview

The application uses **MongoDB Atlas** with **Mongoose** as its ODM. The database architecture consists of **six officially approved collections**:

1. `users`
2. `groceryitems`
3. `inventories`
4. `shoppinglists`
5. `transactions`
6. `notifications`

> [!IMPORTANT]
> **Key Separation of Concerns:** Product catalogue information (`groceryitems`) is strictly separated from user-specific stock information (`inventories`). Do not mix reusable product catalogue attributes with per-user stock quantities, thresholds, or expiry dates.

> [!NOTE]
> **Initial Design Assumption (Single Expiry Batch per Inventory Record):** In the initial implementation, one `inventories` record represents **one product (`productId`) and one expiry date (`expiryDate`)** for a given user. Tracking multiple expiry batches for the same product is a possible future enhancement and is not part of the initial implementation.

> [!NOTE]
> No Mongoose models or database connections have been implemented in source code yet. Exact field-level Mongoose options will be synchronized with the source code as Phases 4–9 are implemented.

---

## 2. Approved Collections (6-Collection Architecture)

### 1. `users` *(Implemented — Phase 5 Task 1: `server/src/models/User.js`)*
- **Purpose & Responsibilities:** Stores registered user accounts, authentication credentials, and profile metadata.
- **User Ownership:** Root ownership entity; all user-scoped collections reference `users._id`.
- **Fields & Data Types:**
  - `_id`: `ObjectId` (primary key)
  - `name`: `String` (required, trimmed, `minlength: 2`, `maxlength: 80`)
  - `email`: `String` (required, unique, lowercase, trimmed, email regex validated)
  - `password`: `String` (required, `minlength: 8`, `select: false`, stored only as a `bcryptjs` hash with 12 salt rounds; stripped in `toJSON` and `toObject` transforms)
  - `createdAt`: `Date` (auto-managed via `timestamps: true`)
  - `updatedAt`: `Date` (auto-managed via `timestamps: true`)
- **Lifecycle & Methods:**
  - `pre('save')`: Hashes `password` with `bcryptjs` (`genSalt(12)`) only when `this.isModified('password')`, preventing double hashing on unrelated field updates. Controllers (`authController.js`) pass plaintext password to `User.create()` so hashing occurs once in the model hook; `login` explicitly queries `.select('+password')` for `comparePassword()`.
  - `comparePassword(candidatePassword)`: Instance method using `bcrypt.compare`.
- **Relationships & References:** Referenced by `inventories.userId`, `shoppinglists.userId`, `transactions.userId`, and `notifications.userId`.
- **Indexes:** Unique index on `email`.

---

### 2. `groceryitems` *(Implemented — Phase 6 Task 1: `server/src/models/GroceryItem.js`)*
- **Purpose & Responsibilities:** Stores **reusable product catalogue information** (product definitions shared across inventory, shopping lists, and transactions without mixing user-specific stock levels).
- **User Ownership & Authorization:** Shared catalogue entity (no `userId` ownership field or admin role). All `/api/v1/grocery-items` endpoints require authenticated access via `protect` middleware.
- **Fields & Data Types:**
  - `_id`: `ObjectId` (primary key)
  - `name`: `String` (required, trimmed, `minlength: 2`, `maxlength: 120`)
  - `genericName`: `String` (optional, trimmed, `maxlength: 100`, default `""`)
  - `category`: `String` (required enum: `Produce`, `Dairy`, `Pantry`, `Bakery`, `Beverages`, `Frozen`, `Protein & Meat`)
  - `tags`: `[String]` (default `[]`; trimmed, lowercased, and deduplicated; max `20` tags, `40` chars each)
  - `unit`: `String` (required enum: `pcs`, `kg`, `g`, `L`, `ml`, `loaf`, `bottle`, `pack`)
  - `averageShelfLifeDays`: `Number` (nullable integer, default `null`, validated `0..3650`)
  - `barcode`: `String` (nullable, trimmed, empty strings normalized to `null`, `3..64` chars when provided)
  - `createdAt`: `Date` (auto-managed via `timestamps: true`)
  - `updatedAt`: `Date` (auto-managed via `timestamps: true`)
- **Relationships & References:** Will be referenced by `inventories.productId`, `shoppinglists.items.productId`, and `transactions.productId`.
- **Referential Integrity (Phase 7 Requirement):** Deleting a `GroceryItem` must not silently cascade-delete or orphan `inventories` records; `groceryController.js` checks `mongoose.models.Inventory` once registered and returns `409 Conflict` if referenced.
- **Indexes:**
  - Compound index on `{ category: 1, name: 1 }` for category-filtered alphabetical queries.
  - Text index on `{ name: 'text', genericName: 'text', tags: 'text' }` for catalogue search metadata.
  - Unique partial index on `{ barcode: 1 }` with `partialFilterExpression: { barcode: { $type: 'string' } }`, enforcing uniqueness for non-null barcodes while allowing multiple items with `barcode: null`.

---

### 3. `inventories` *(Implemented — Phase 7 Task 1: `server/src/models/Inventory.js`)*
- **Purpose & Responsibilities:** Stores **user-specific stock information** for products in a user's pantry/inventory, including current quantity, minimum stock threshold, storage location, total purchase price, and date-only expiry date. Reusable catalogue fields (`name`, `category`, `unit`) remain on `groceryitems`.
- **User Ownership:** Strictly owned by a user via `userId`. All read, update, and delete operations scope queries to `req.user.id` from verified JWTs and ignore any client-supplied `userId`.
- **Fields & Data Types:**
  - `_id`: `ObjectId` (primary key)
  - `userId`: `ObjectId` (required, references `users._id`)
  - `productId`: `ObjectId` (required, references `groceryitems._id`)
  - `quantity`: `Number` (required, finite `>= 0`, max `1,000,000`)
  - `minimumStock`: `Number` (default `0`, finite `>= 0`, max `1,000,000`)
  - `storageLocation`: `String` (required enum: `Fridge`, `Pantry`, `Freezer`, `Countertop`)
  - `purchasePrice`: `Number` (nullable, default `null`, finite `>= 0`, max `1,000,000`; represents total amount paid for the recorded quantity, not per-unit price)
  - `expiryDate`: `Date` (nullable, default `null`, normalized to date-only UTC midnight `YYYY-MM-DDT00:00:00.000Z`)
  - `createdAt`: `Date` (auto-managed via `timestamps: true`)
  - `updatedAt`: `Date` (auto-managed via `timestamps: true`)
- **Relationships & References:** Belongs to `users` (`userId`); references `groceryitems` (`productId`); will be referenced by `transactions.inventoryId` (Phase 7 Task 2) and `notifications.inventoryId` (Phase 8).
- **Validation Rules:** Non-negative `quantity`, `minimumStock`, and `purchasePrice`; valid `userId` and existing `GroceryItem` `productId` reference; `storageLocation` enum enforcement; valid date-only `expiryDate` or `null`.
- **Indexes:**
  - Unique compound index on `{ userId: 1, productId: 1, expiryDate: 1 }` (enforces one inventory record per user, product, and date-only expiry date, including at most one `null`-expiry record per user+product while allowing different products with `expiryDate: null`).
  - Compound index on `{ userId: 1, expiryDate: 1 }` (supports Phase 8 expiry alert queries).
  - Compound index on `{ userId: 1, storageLocation: 1 }` (supports storage-location filtering).
  - Index on `{ productId: 1 }` (supports `GroceryItem` deletion referential-integrity checks).
- **Query & Aggregation Engine (Phase 9 Task 1):** `GET /api/v1/inventory` uses a user-scoped `$match` (`userId`), `$lookup` into `groceryitems`, and `$facet` to compute global per-user summary counts (`totalItems`, `lowStockCount`, `expiringSoonCount`, `expiredCount`) alongside filtered/sorted/paginated items without duplicating catalogue fields or adding redundant write-heavy indexes.

---

### 4. `shoppinglists`
- **Purpose & Responsibilities:** Manages user-owned grocery shopping lists and planned items to purchase.
- **User Ownership:** Strictly owned by a user via `userId`. Users can only view and modify their own shopping lists.
- **Important Fields & Data Types:**
  - `_id`: `ObjectId` (primary key)
  - `userId`: `ObjectId` (required, references `users._id`)
  - `title`: `String` (required, trimmed, e.g., "Weekly Groceries")
  - `items`: `Array` of item subdocuments:
    - `productId`: `ObjectId` (optional/required reference to `groceryitems._id`)
    - `name`: `String` (item display name)
    - `quantity`: `Number` (required, `> 0`)
    - `unit`: `String` (required)
    - `isPurchased`: `Boolean` (default `false`)
  - `status`: `String` (e.g., `active`, `completed`)
  - `createdAt`: `Date` (auto-managed)
  - `updatedAt`: `Date` (auto-managed)
- **Relationships & References:** Belongs to `users` (`userId`); list items reference `groceryitems` (`productId`).
- **Validation Rules:** `title` required; item `quantity` must be positive (`> 0`); `userId` required.
- **Indexes:** Compound index on `(userId, status)` and `(userId, createdAt)` for fast list retrieval.

---

### 5. `transactions` *(Implemented — Phase 7 Task 2: `server/src/models/Transaction.js`)*
- **Purpose & Responsibilities:** Records an immutable audit trail of inventory stock movements (`ADD`, `CONSUME`, `RESTOCK`, `ADJUST`, `EXPIRED_REMOVAL`). Written atomically alongside `inventories.quantity` updates inside a Mongoose session transaction (`session.withTransaction()`), which requires a MongoDB replica set (such as MongoDB Atlas) and returns `503` rather than falling back to non-atomic writes if unsupported.
- **User Ownership:** Scoped to a user via `userId` derived from `req.user.id`. Users can only record and view their own stock movement history.
- **Fields & Data Types:**
  - `_id`: `ObjectId` (primary key)
  - `userId`: `ObjectId` (required, references `users._id`)
  - `inventoryId`: `ObjectId` (required, references `inventories._id`)
  - `productId`: `ObjectId` (required, references `groceryitems._id`)
  - `type`: `String` (required enum: `ADD`, `CONSUME`, `RESTOCK`, `ADJUST`, `EXPIRED_REMOVAL`)
  - `quantityChange`: `Number` (required, finite `> 0`, max `1,000,000`; positive magnitude of the operation, e.g., `Math.abs(newQuantity - previousQuantity)` for `ADJUST`)
  - `previousQuantity`: `Number` (required, finite `>= 0`, max `1,000,000`)
  - `newQuantity`: `Number` (required, finite `>= 0`, max `1,000,000`)
  - `note`: `String` (optional, trimmed, `maxlength: 300`, default `""`)
  - `createdAt` / `updatedAt`: `Date` (auto-managed via `timestamps: true`)
- **Relationships & References:** Belongs to `users` (`userId`); references `inventories` (`inventoryId`) and `groceryitems` (`productId`).
- **Validation Rules:** Valid movement `type` enum; `quantityChange > 0`; `previousQuantity >= 0` and `newQuantity >= 0`; `ADJUST` requires `targetQuantity` differing from `previousQuantity`; `ADD`/`RESTOCK`/`CONSUME`/`EXPIRED_REMOVAL` require `quantity > 0`; unexpected request fields rejected with `400`.
- **Indexes:** Compound index on `{ userId: 1, createdAt: -1 }` and `{ inventoryId: 1, createdAt: -1 }` for chronological movement history.

---

### 6. `notifications` *(Implemented — Phase 8 Task 1: `server/src/models/Notification.js`)*
- **Purpose & Responsibilities:** Tracks low-stock and expiry alerts generated for a user's inventory items, including active/resolved lifecycle, read status, and dismissed status.
- **User Ownership:** Strictly owned by a user via `userId`. Users only receive, view, and manage their own notifications.
- **Fields & Data Types:**
  - `_id`: `ObjectId` (primary key)
  - `userId`: `ObjectId` (required, references `users._id`)
  - `inventoryId`: `ObjectId` (required, references `inventories._id`)
  - `productId`: `ObjectId` (required, references `groceryitems._id`)
  - `type`: `String` (required enum: `LOW_STOCK`, `EXPIRING_SOON`, `EXPIRED`)
  - `title`: `String` (required, trimmed, `maxlength: 140`)
  - `message`: `String` (required, trimmed, `maxlength: 400`)
  - `isActive`: `Boolean` (default `true`; set to `false` when the alert condition resolves)
  - `isRead`: `Boolean` (default `false`)
  - `isDismissed`: `Boolean` (default `false`; preserved while active across repeated syncs, reset on reopening after resolution)
  - `resolvedAt`: `Date` (nullable, default `null`; set when `isActive` transitions to `false`)
  - `createdAt` / `updatedAt`: `Date` (auto-managed via `timestamps: true`)
- **Relationships & References:** Belongs to `users` (`userId`); references `inventories` (`inventoryId`) and `groceryitems` (`productId`). Deleted automatically when the associated `Inventory` record is deleted.
- **Validation Rules:** Valid alert `type` enum; non-empty `title` and `message`; `userId`, `inventoryId`, and `productId` required.
- **Lifecycle & API Scope (Phase 8 Tasks 1–2):** Exposed via `/api/v1/alerts` (`GET /`, `GET /unread-count`, `PATCH /:id/read`, `PATCH /:id/dismiss`) scoped strictly to `req.user.id`. Marking as read never resolves an alert; dismissing sets `isDismissed: true` and `isRead: true` without deleting the document or blocking future automatic resolution/reactivation in `alertService.js`.
- **Indexes:**
  - Unique compound index on `{ userId: 1, inventoryId: 1, type: 1 }` (canonical duplicate-prevention key ensuring one notification per user, inventory record, and alert type).
  - Compound index on `{ userId: 1, isActive: 1, isDismissed: 1, isRead: 1, createdAt: -1 }` for fast unread/active alert badge counts and notification feeds.
  - Index on `{ inventoryId: 1 }` for fast cleanup when an inventory record is deleted.

---

## 3. Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ INVENTORIES : "owns"
    USERS ||--o{ SHOPPING_LISTS : "owns"
    USERS ||--o{ TRANSACTIONS : "records"
    USERS ||--o{ NOTIFICATIONS : "receives"
    GROCERY_ITEMS ||--o{ INVENTORIES : "catalogued_in"
    GROCERY_ITEMS ||--o{ SHOPPING_LISTS : "referenced_by"
    GROCERY_ITEMS ||--o{ TRANSACTIONS : "referenced_by"
    INVENTORIES ||--o{ TRANSACTIONS : "tracks_movements"
    INVENTORIES ||--o{ NOTIFICATIONS : "triggers_alerts"

    USERS {
        ObjectId _id PK
        string name
        string email
        string password
    }
    GROCERY_ITEMS {
        ObjectId _id PK
        string name
        string category
        string defaultUnit
        string brand
    }
    INVENTORIES {
        ObjectId _id PK
        ObjectId userId FK
        ObjectId productId FK
        number quantity
        string unit
        number minThreshold
        date expiryDate
    }
    SHOPPING_LISTS {
        ObjectId _id PK
        ObjectId userId FK
        string title
        array items
        string status
    }
    TRANSACTIONS {
        ObjectId _id PK
        ObjectId userId FK
        ObjectId inventoryId FK
        ObjectId productId FK
        string type
        number quantityChange
        number newQuantity
    }
    NOTIFICATIONS {
        ObjectId _id PK
        ObjectId userId FK
        ObjectId inventoryId FK
        ObjectId productId FK
        string type
        string message
        boolean isRead
    }
```

---

## 4. Data Consistency & Integrity Rules

- **Strict Ownership Isolation:** Every query and mutation on `inventories`, `shoppinglists`, `transactions`, and `notifications` must scope by `userId` from the authenticated JWT session.
- **Catalogue vs. Stock Separation:** Product metadata lives in `groceryitems`; user-specific quantities, thresholds, and expiry dates live in `inventories`.
- **Non-Negative Stock:** `inventories.quantity` and `inventories.minThreshold` must never drop below `0`.
- **Transaction Synchronization:** Inventory quantity updates (Phase 7) must record corresponding entries in `transactions` to keep stock movements auditable.
