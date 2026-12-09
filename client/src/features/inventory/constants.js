export const STORAGE_LOCATIONS = Object.freeze([
  'Fridge',
  'Pantry',
  'Freezer',
  'Countertop',
]);

export const TRANSACTION_TYPES = Object.freeze([
  'ADD',
  'RESTOCK',
  'CONSUME',
  'ADJUST',
  'EXPIRED_REMOVAL',
]);

export const TRANSACTION_TYPE_META = Object.freeze({
  ADD: {
    label: 'Add Stock',
    shortLabel: 'Added',
    badgeVariant: 'success',
    usesTargetQuantity: false,
    description: 'Increase current stock by adding newly acquired items.',
  },
  RESTOCK: {
    label: 'Restock',
    shortLabel: 'Restocked',
    badgeVariant: 'success',
    usesTargetQuantity: false,
    description: 'Increase current stock and record the movement as a restock.',
  },
  CONSUME: {
    label: 'Consume',
    shortLabel: 'Consumed',
    badgeVariant: 'warning',
    usesTargetQuantity: false,
    description: 'Decrease current stock as items are used or cooked.',
  },
  ADJUST: {
    label: 'Adjust Total',
    shortLabel: 'Adjusted',
    badgeVariant: 'info',
    usesTargetQuantity: true,
    description:
      'Set stock to an explicit target quantity (recount) rather than adding or subtracting an amount.',
  },
  EXPIRED_REMOVAL: {
    label: 'Remove Expired',
    shortLabel: 'Expired Removal',
    badgeVariant: 'danger',
    usesTargetQuantity: false,
    description: 'Decrease current stock to remove spoiled or expired items.',
  },
});

export const DEFAULT_INVENTORY_PAGE_SIZE = 10;
export const DEFAULT_TRANSACTION_PAGE_SIZE = 10;
export const MAX_QUANTITY = 1000000;
export const MAX_PURCHASE_PRICE = 1000000;
export const MAX_TRANSACTION_NOTE_LENGTH = 300;

export const INVENTORY_ALERT_OPTIONS = Object.freeze([
  { value: 'expired', label: 'Expired' },
  { value: 'expiringSoon', label: 'Expiring Soon' },
  { value: 'lowStock', label: 'Low Stock' },
]);

export const INVENTORY_PRESET_OPTIONS = Object.freeze([
  {
    value: 'cookTonight',
    label: 'Cook Tonight',
    description:
      'Expiring-soon items in Produce, Dairy, or Protein & Meat (earliest expiry first).',
  },
  {
    value: 'quickRestock',
    label: 'Quick Restock',
    description:
      'Low-stock or expired items (sorted by category, then product name).',
  },
  {
    value: 'highValuePerishables',
    label: 'High-Value Perishables',
    description:
      'Items tagged perishable with total purchase price of $150 or more.',
  },
]);

export const INVENTORY_SORT_OPTIONS = Object.freeze([
  { value: 'expiryDate', label: 'Expiry Date (Earliest)' },
  { value: 'purchasePrice', label: 'Total Price (Highest)' },
  { value: 'quantity', label: 'Quantity (Lowest)' },
]);
