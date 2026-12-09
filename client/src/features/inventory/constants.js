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
