# Frontend Design System & UI Architecture

> **Project:** Smart Grocery List & Inventory Manager
> **Author:** Akash Das
> **Last Updated:** 2026-12-09
> **Status:** Phase 10 – Task 2 Implemented

---

## 1. Design Direction

The interface uses a clean, calm **Fresh Pantry** aesthetic built around a deep emerald/forest green primary color paired with neutral slate surfaces and high-contrast semantic status tokens. The goal is clarity, scannability, and low visual clutter for daily grocery and inventory workflows.

---

## 2. Design Tokens (`client/src/index.css` via Tailwind CSS v4 `@theme`)

### Primary Palette (Fresh Deep Green)
| Token | Hex | Intended Usage |
| :--- | :--- | :--- |
| `--color-primary-50` | `#ecfdf5` | Subtle tinted backgrounds, secondary buttons, icon badges |
| `--color-primary-100` | `#d1fae5` | Hover states for secondary surfaces |
| `--color-primary-200` | `#a7f3d0` | Subtle green borders |
| `--color-primary-500` | `#10b981` | Accent highlights |
| `--color-primary-600` | `#059669` | Focus rings (`focus-visible:ring-primary-600`) and active borders |
| `--color-primary-700` | `#047857` | Primary button fills (`text-white` for strong contrast) |
| `--color-primary-800` | `#065f46` | Primary button hover states and primary badge text |
| `--color-primary-900` | `#064e3b` | Deep accent text |

### Neutral & Surface Palette
| Token | Hex | Intended Usage |
| :--- | :--- | :--- |
| `--color-surface-canvas` | `#f8fafc` | Main page background |
| `--color-surface-card` | `#ffffff` | Cards, inputs, modals |
| `--color-surface-muted` | `#f1f5f9` | Disabled inputs, subtle hover backgrounds, neutral badges |
| `--color-border-subtle` | `#e2e8f0` | Card borders, section dividers |
| `--color-border-strong` | `#cbd5e1` | Input borders, dashed empty-state borders |
| `--color-text-primary` | `#0f172a` | Headings, labels, primary content |
| `--color-text-secondary` | `#475569` | Body copy, descriptions |
| `--color-text-muted` | `#64748b` | Captions, helper text, placeholders |

### Semantic Status Tokens
| Status | Background (`-bg`) | Text (`-text`) | Border (`-border`) |
| :--- | :--- | :--- | :--- |
| **Success** | `#ecfdf5` | `#065f46` | `#a7f3d0` |
| **Warning** | `#fffbeb` | `#92400e` | `#fde68a` |
| **Danger** | `#fef2f2` | `#991b1b` | `#fecaca` |
| **Info** | `#eff6ff` | `#1e40af` | `#bfdbfe` |

### Radii & Shadows
- **Radii:** `--radius-sm` (`0.375rem`), `--radius-md` (`0.5rem`), `--radius-lg` (`0.75rem`), `--radius-xl` (`1rem`)
- **Shadows:** `--shadow-card` (subtle 1px-style card lift), `--shadow-elevated` (modals/overlays)

---

## 3. Typography & Layout Conventions

- **Font Stack:** `"Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
- **Hierarchy:**
  - Page Title: `text-2xl font-bold tracking-tight sm:text-3xl`
  - Section Heading: `text-lg font-semibold`
  - Card Title: `text-base font-semibold`
  - Body Copy: `text-sm`
  - Labels: `text-sm font-medium`
  - Captions / Hints / Errors: `text-xs`
- **Page Container:** Centered max-width (`max-w-6xl mx-auto px-4 py-8 sm:px-6 lg:px-8`) with consistent vertical section spacing (`space-y-10`).

---

## 4. Shared Component Architecture & Conventions

- **File Naming:** `PascalCase.jsx` for React components (`Button.jsx`, `PageHeader.jsx`), `camelCase.js` for utilities (`cn.js`).
- **Barrel Exports:** `client/src/components/ui/index.js` and `client/src/components/common/index.js`.
- **Class Merging:** `cn()` in `client/src/utils/cn.js` combines base, variant, size, and caller `className` overrides cleanly.

### `client/src/components/ui/` (Reusable Primitives)
- `Button`: Variants (`primary`, `secondary`, `outline`, `ghost`, `danger`), sizes (`sm`, `md`, `lg`), `loading` spinner, `leftIcon`/`rightIcon`.
- `Input`: Auto-generated `useId()` label association, `leftIcon`, `hint`, and `error` (`aria-invalid` + `aria-describedby` + `role="alert"`).
- `Select`: Accessible native `<select>` with `useId()`, `options`, `placeholder`, `hint`, and `error`.
- `Card` (`Card`, `CardHeader`, `CardTitle`, `CardDescription`): Surface container with configurable `padding` (`none`, `sm`, `md`, `lg`).
- `Badge`: Semantic status pills (`neutral`, `primary`, `success`, `warning`, `danger`, `info`) in `sm` and `md` sizes.
- `Spinner`: Accessible loading indicator (`role="status"`, `aria-label`, `sr-only` text).
- `Modal`: Accessible dialog (`role="dialog"`, `aria-modal="true"`, `aria-labelledby` or `ariaLabel` fallback, initial focus placement, `Tab`/`Shift+Tab` keyboard focus trapping, focus restoration on close, `document.body` scroll locking, Escape key dismissal, strict `event.target === event.currentTarget` backdrop dismissal, and `max-h-[90vh] overflow-y-auto` internal scrolling for small viewports).

### `client/src/components/common/` (Shared Application Components)
- `PageHeader`: Responsive page title, optional badge, description, and action slot.
- `SectionContainer`: Section heading, description, optional actions, and content spacing.
- `EmptyState`: Dashed empty-state container with icon, title, description, and optional action.
- `LoadingState`: Centered `Spinner` with accessible loading label for async data views.
- `ErrorState`: Accessible `role="alert"` error presentation with `AlertCircle` icon, message, and optional `onRetry` action button.
- `PaginationBar`: Shared server-side pagination bar (`<nav aria-label="Pagination">`) inside `Card` (`padding="sm"`), displaying current page, total pages, total count with singular/plural item labels, and `Previous`/`Next` `Button` controls respecting `hasPrevPage`, `hasNextPage`, and `isLoading`. Used across `GroceryCataloguePage`, `InventoryPage`, and `AlertsPage`, backed by `getPaginationMeta()` in `client/src/utils/pagination.js`.

---

## 5. Accessibility & Responsive Principles

- **Keyboard Focus:** Interactive elements use `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 focus-visible:ring-offset-2`.
- **Form Semantics:** Every `Input` and `Select` associates `<label htmlFor>` with its control and links error/hint text via `aria-describedby`.
- **Iconography:** Decorative Lucide icons use `aria-hidden="true"`; icon-only buttons (e.g., modal close, mobile menu trigger) provide explicit `aria-label`.
- **Mobile-First Responsive Grids:** Grids scale from single-column on mobile (`grid-cols-1`) to multi-column on `sm:`, `md:`, and `lg:` breakpoints.
- **Long-Content Wrapping:** Table cells (`max-w-xs`) and mobile card headers (`min-w-0 flex-1` paired with `shrink-0` badges/prices) use `break-words` for long product names, generic names, locations, alert messages, and shopping-list titles/items so narrow mobile viewports do not overflow horizontally.
- **Accessible Status & Error Feedback:** Non-urgent transient feedback banners (e.g., inventory mutation confirmations, alert read/dismiss confirmations, and shopping-list preview notices) use `role="status"` with `aria-live="polite"`, while actual error banners use `role="alert"`.

---

## 6. Application Shell & Layout Conventions (`client/src/layouts/`)

- **`AppLayout.jsx`:** Wraps all primary routes via `<Outlet />`, managing local `isMobileNavOpen` state and `menuButtonRef` without polluting global Redux state.
- **`Sidebar.jsx` & `navConfig.js`:** Centralized route definitions (`NAV_ITEMS`, `getRouteMeta`) drive the fixed desktop sidebar (`hidden lg:flex lg:w-64`), mobile drawer, and `TopHeader` title/subtitle. Active links use `NavLink` (`aria-current="page"` and `bg-primary-50 text-primary-800 border-primary-200`).
- **`MobileDrawer.jsx`:** Accessible `< lg` slide-over drawer (`role="dialog"`, `aria-modal="true"`, `Tab`/`Shift+Tab` focus trap, `Escape` & backdrop dismissal, `document.body.style.overflow = 'hidden'`, focus restoration to hamburger trigger, and auto-close on navigation).
- **`TopHeader.jsx`:** Displays route-derived title/subtitle, non-functional notifications placeholder button, and illustrative `Guest Preview` profile pill.
- **Redux Store Note:** `client/src/store/store.js` registers four domain slices (`grocery`, `inventory`, `shoppingList`, `alerts`), resolving the earlier empty-reducer console error while keeping local UI state (`isMobileNavOpen`, modals, search/filter inputs) in components.
