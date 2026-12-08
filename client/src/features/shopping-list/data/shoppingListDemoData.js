/**
 * Static demonstration dataset for Shopping Lists (ShoppingList model).
 * Represents user-owned shopping lists and requested items referencing
 * GroceryItem products via `productId`. All values and interactions are
 * strictly illustrative and local-only.
 */

export const DEMO_SHOPPING_LISTS = [
  {
    id: 'list-1',
    userId: 'demo-user-1',
    title: 'Weekly Essentials',
    createdAtLabel: 'Dec 08, 2026',
    status: 'Active',
    items: [
      {
        id: 'sli-1',
        productId: 'prod-3',
        name: 'Pasture-Raised Whole Milk',
        quantity: 2,
        unit: 'L',
        estimatedPrice: 6.4,
        isPurchased: true,
      },
      {
        id: 'sli-2',
        productId: 'prod-2',
        name: 'Baby Spinach Leaves',
        quantity: 200,
        unit: 'g',
        estimatedPrice: 3.1,
        isPurchased: false,
      },
      {
        id: 'sli-3',
        productId: 'prod-6',
        name: 'Whole Grain Rolled Oats',
        quantity: 500,
        unit: 'g',
        estimatedPrice: 3.5,
        isPurchased: false,
      },
      {
        id: 'sli-4',
        productId: 'prod-1',
        name: 'Organic Fuji Apples',
        quantity: 1.5,
        unit: 'kg',
        estimatedPrice: 4.5,
        isPurchased: false,
      },
    ],
  },
  {
    id: 'list-2',
    userId: 'demo-user-1',
    title: 'Weekend Brunch Prep',
    createdAtLabel: 'Dec 07, 2026',
    status: 'Active',
    items: [
      {
        id: 'sli-5',
        productId: 'prod-7',
        name: 'Artisan Sourdough Loaf',
        quantity: 1,
        unit: 'loaf',
        estimatedPrice: 4.8,
        isPurchased: true,
      },
      {
        id: 'sli-6',
        productId: 'prod-4',
        name: 'Plain Greek Yogurt',
        quantity: 500,
        unit: 'g',
        estimatedPrice: 4.1,
        isPurchased: true,
      },
      {
        id: 'sli-7',
        productId: 'prod-8',
        name: 'Frozen Mixed Berries',
        quantity: 1,
        unit: 'pack',
        estimatedPrice: 6.25,
        isPurchased: false,
      },
    ],
  },
  {
    id: 'list-3',
    userId: 'demo-user-1',
    title: 'Pantry Restock',
    createdAtLabel: 'Dec 04, 2026',
    status: 'Completed',
    items: [
      {
        id: 'sli-8',
        productId: 'prod-5',
        name: 'Cold-Pressed Extra Virgin Olive Oil',
        quantity: 1,
        unit: 'bottle',
        estimatedPrice: 12.99,
        isPurchased: true,
      },
      {
        id: 'sli-9',
        productId: 'prod-6',
        name: 'Whole Grain Rolled Oats',
        quantity: 1,
        unit: 'kg',
        estimatedPrice: 5.5,
        isPurchased: true,
      },
    ],
  },
];
