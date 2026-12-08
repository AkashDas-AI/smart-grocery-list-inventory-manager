/**
 * Static demonstration dataset for the Phase 2 Task 3 Dashboard UI.
 * All values are strictly illustrative placeholders and do not represent
 * live database records or computed inventory alerts.
 */

export const DEMO_SUMMARY_METRICS = [
  {
    id: 'total-items',
    label: 'Total Inventory Items',
    value: 24,
    helper: 'Illustrative stock count',
    tone: 'primary',
  },
  {
    id: 'low-stock',
    label: 'Low Stock Items',
    value: 4,
    helper: 'Below minimum threshold',
    tone: 'warning',
  },
  {
    id: 'expiring-soon',
    label: 'Expiring Soon',
    value: 3,
    helper: 'Approaching expiry date',
    tone: 'info',
  },
  {
    id: 'expired',
    label: 'Expired Items',
    value: 1,
    helper: 'Needs immediate review',
    tone: 'danger',
  },
];

export const DEMO_CATEGORY_DISTRIBUTION = [
  { category: 'Produce', items: 7 },
  { category: 'Pantry', items: 6 },
  { category: 'Dairy', items: 5 },
  { category: 'Beverages', items: 3 },
  { category: 'Bakery', items: 2 },
  { category: 'Frozen', items: 1 },
];

export const DEMO_EXPIRING_ITEMS = [
  {
    id: 'exp-1',
    name: 'Fresh Spinach',
    category: 'Produce',
    quantity: '150 g',
    expiryDate: 'Dec 10, 2026',
    status: 'Expiring Soon',
    variant: 'warning',
  },
  {
    id: 'exp-2',
    name: 'Whole Milk',
    category: 'Dairy',
    quantity: '1 L',
    expiryDate: 'Dec 11, 2026',
    status: 'Expiring Soon',
    variant: 'warning',
  },
  {
    id: 'exp-3',
    name: 'Sourdough Bread',
    category: 'Bakery',
    quantity: '1 loaf',
    expiryDate: 'Dec 12, 2026',
    status: 'Use This Week',
    variant: 'info',
  },
  {
    id: 'exp-4',
    name: 'Greek Yogurt',
    category: 'Dairy',
    quantity: '500 g',
    expiryDate: 'Dec 06, 2026',
    status: 'Expired',
    variant: 'danger',
  },
];

export const DEMO_LOW_STOCK_ITEMS = [
  {
    id: 'low-1',
    name: 'Rolled Oats',
    category: 'Pantry',
    currentQuantity: 200,
    minimumQuantity: 500,
    unit: 'g',
    status: 'Critical Stock',
    variant: 'danger',
  },
  {
    id: 'low-2',
    name: 'Extra Virgin Olive Oil',
    category: 'Pantry',
    currentQuantity: 1,
    minimumQuantity: 2,
    unit: 'bottles',
    status: 'Low Stock',
    variant: 'warning',
  },
  {
    id: 'low-3',
    name: 'Brown Rice',
    category: 'Pantry',
    currentQuantity: 0.5,
    minimumQuantity: 1,
    unit: 'kg',
    status: 'Low Stock',
    variant: 'warning',
  },
  {
    id: 'low-4',
    name: 'Free-Range Eggs',
    category: 'Dairy',
    currentQuantity: 3,
    minimumQuantity: 6,
    unit: 'pcs',
    status: 'Low Stock',
    variant: 'warning',
  },
];

export const DEMO_RECENT_ACTIVITY = [
  {
    id: 'act-1',
    action: 'Item added',
    detail: 'Organic Apples added to Produce catalogue',
    timeLabel: 'Demo · 2h ago',
    type: 'add',
  },
  {
    id: 'act-2',
    action: 'Quantity updated',
    detail: 'Whole Milk adjusted to 1 L in Fridge',
    timeLabel: 'Demo · 5h ago',
    type: 'update',
  },
  {
    id: 'act-3',
    action: 'Shopping list prepared',
    detail: 'Weekly Essentials list drafted with 5 items',
    timeLabel: 'Demo · Yesterday',
    type: 'list',
  },
  {
    id: 'act-4',
    action: 'Marked for restocking',
    detail: 'Extra Virgin Olive Oil flagged below minimum stock',
    timeLabel: 'Demo · 2 days ago',
    type: 'restock',
  },
];
