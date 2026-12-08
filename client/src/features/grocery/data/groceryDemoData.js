/**
 * Static demonstration dataset for the Grocery Catalogue (GroceryItem model).
 * Represents reusable product catalogue metadata, strictly separate from
 * user-specific inventory stock records.
 */

export const DEMO_GROCERY_CATEGORIES = [
  'Produce',
  'Dairy',
  'Pantry',
  'Bakery',
  'Beverages',
  'Frozen',
];

export const DEMO_GROCERY_UNITS = [
  'pcs',
  'kg',
  'g',
  'L',
  'ml',
  'loaf',
  'bottle',
  'pack',
];

export const DEMO_GROCERY_PRODUCTS = [
  {
    id: 'prod-1',
    name: 'Organic Fuji Apples',
    genericName: 'Apple',
    category: 'Produce',
    tags: ['fruit', 'fresh', 'snack'],
    unit: 'kg',
    averageShelfLifeDays: 14,
    barcode: '8901234500112',
  },
  {
    id: 'prod-2',
    name: 'Baby Spinach Leaves',
    genericName: 'Spinach',
    category: 'Produce',
    tags: ['leafy-green', 'salad'],
    unit: 'g',
    averageShelfLifeDays: 5,
    barcode: null,
  },
  {
    id: 'prod-3',
    name: 'Pasture-Raised Whole Milk',
    genericName: 'Whole Milk',
    category: 'Dairy',
    tags: ['dairy', 'breakfast'],
    unit: 'L',
    averageShelfLifeDays: 7,
    barcode: '8901234500204',
  },
  {
    id: 'prod-4',
    name: 'Plain Greek Yogurt',
    genericName: 'Greek Yogurt',
    category: 'Dairy',
    tags: ['dairy', 'high-protein'],
    unit: 'g',
    averageShelfLifeDays: 10,
    barcode: '8901234500289',
  },
  {
    id: 'prod-5',
    name: 'Cold-Pressed Extra Virgin Olive Oil',
    genericName: 'Olive Oil',
    category: 'Pantry',
    tags: ['cooking', 'oil', 'staple'],
    unit: 'bottle',
    averageShelfLifeDays: 365,
    barcode: '8901234500340',
  },
  {
    id: 'prod-6',
    name: 'Whole Grain Rolled Oats',
    genericName: 'Rolled Oats',
    category: 'Pantry',
    tags: ['grain', 'breakfast', 'fiber'],
    unit: 'g',
    averageShelfLifeDays: 180,
    barcode: '8901234500418',
  },
  {
    id: 'prod-7',
    name: 'Artisan Sourdough Loaf',
    genericName: 'Sourdough Bread',
    category: 'Bakery',
    tags: ['bread', 'bakery'],
    unit: 'loaf',
    averageShelfLifeDays: 4,
    barcode: null,
  },
  {
    id: 'prod-8',
    name: 'Frozen Mixed Berries',
    genericName: 'Mixed Berries',
    category: 'Frozen',
    tags: ['fruit', 'smoothie', 'frozen'],
    unit: 'pack',
    averageShelfLifeDays: 270,
    barcode: '8901234500555',
  },
];
