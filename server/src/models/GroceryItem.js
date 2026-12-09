import mongoose from 'mongoose';

export const GROCERY_CATEGORIES = Object.freeze([
  'Produce',
  'Dairy',
  'Pantry',
  'Bakery',
  'Beverages',
  'Frozen',
  'Protein & Meat',
]);

export const GROCERY_UNITS = Object.freeze([
  'pcs',
  'kg',
  'g',
  'L',
  'ml',
  'loaf',
  'bottle',
  'pack',
]);

export const MAX_SHELF_LIFE_DAYS = 3650;
export const MAX_TAGS_COUNT = 20;

/**
 * Normalizes a barcode input so empty/whitespace values become null.
 * @param {unknown} value
 * @returns {string | null}
 */
export function normalizeBarcode(value) {
  if (value === null || value === undefined) {
    return null;
  }
  const trimmed = String(value).trim();
  return trimmed.length > 0 ? trimmed : null;
}

/**
 * Normalizes and deduplicates an array of tags (trimmed, lowercase, non-empty).
 * @param {unknown} value
 * @returns {string[]}
 */
export function normalizeTags(value) {
  if (!Array.isArray(value)) {
    return [];
  }

  const seen = new Set();
  const normalized = [];

  for (const rawTag of value) {
    if (typeof rawTag !== 'string') continue;
    const tag = rawTag.trim().toLowerCase();
    if (!tag || seen.has(tag)) continue;
    seen.add(tag);
    normalized.push(tag);
  }

  return normalized;
}

const groceryItemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      minlength: [2, 'Product name must be at least 2 characters'],
      maxlength: [120, 'Product name cannot exceed 120 characters'],
    },
    genericName: {
      type: String,
      trim: true,
      maxlength: [100, 'Generic name cannot exceed 100 characters'],
      default: '',
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      enum: {
        values: GROCERY_CATEGORIES,
        message: `Category must be one of: ${GROCERY_CATEGORIES.join(', ')}`,
      },
    },
    tags: {
      type: [String],
      default: [],
      set: normalizeTags,
      validate: [
        {
          validator(tags) {
            return Array.isArray(tags) && tags.length <= MAX_TAGS_COUNT;
          },
          message: `Cannot assign more than ${MAX_TAGS_COUNT} tags`,
        },
        {
          validator(tags) {
            return tags.every((tag) => tag.length <= 40);
          },
          message: 'Each tag cannot exceed 40 characters',
        },
      ],
    },
    unit: {
      type: String,
      required: [true, 'Unit is required'],
      trim: true,
      enum: {
        values: GROCERY_UNITS,
        message: `Unit must be one of: ${GROCERY_UNITS.join(', ')}`,
      },
    },
    averageShelfLifeDays: {
      type: Number,
      default: null,
      validate: {
        validator(value) {
          if (value === null || value === undefined) return true;
          return (
            Number.isInteger(value) &&
            value >= 0 &&
            value <= MAX_SHELF_LIFE_DAYS
          );
        },
        message: `Average shelf life must be an integer between 0 and ${MAX_SHELF_LIFE_DAYS} days`,
      },
    },
    barcode: {
      type: String,
      default: null,
      set: normalizeBarcode,
      validate: {
        validator(value) {
          if (value === null || value === undefined) return true;
          return value.length >= 3 && value.length <= 64;
        },
        message: 'Barcode must be between 3 and 64 characters when provided',
      },
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for category-filtered alphabetical catalogue queries
groceryItemSchema.index({ category: 1, name: 1 });

// Text index supporting catalogue search across primary product metadata
groceryItemSchema.index({ name: 'text', genericName: 'text', tags: 'text' });

// Enforce unique barcodes only for non-null string values, allowing multiple items with barcode: null
groceryItemSchema.index(
  { barcode: 1 },
  {
    unique: true,
    partialFilterExpression: { barcode: { $type: 'string' } },
  }
);

const GroceryItem =
  mongoose.models.GroceryItem ||
  mongoose.model('GroceryItem', groceryItemSchema);

export default GroceryItem;
