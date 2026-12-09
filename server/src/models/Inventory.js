import mongoose from 'mongoose';

export const STORAGE_LOCATIONS = Object.freeze([
  'Fridge',
  'Pantry',
  'Freezer',
  'Countertop',
]);

export const MAX_QUANTITY = 1000000;
export const MAX_PURCHASE_PRICE = 1000000;

/**
 * Normalizes an expiry date input into date-only UTC midnight (YYYY-MM-DDT00:00:00.000Z),
 * or returns null when omitted/blank.
 * @param {unknown} value
 * @returns {Date | null}
 */
export function normalizeExpiryDate(value) {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) {
      return value;
    }
    return new Date(
      Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate())
    );
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return null;

    // Support YYYY-MM-DD explicitly without local timezone shift
    const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
    if (dateOnlyMatch) {
      const year = Number(dateOnlyMatch[1]);
      const month = Number(dateOnlyMatch[2]);
      const day = Number(dateOnlyMatch[3]);
      const utcDate = new Date(Date.UTC(year, month - 1, day));
      if (
        utcDate.getUTCFullYear() === year &&
        utcDate.getUTCMonth() === month - 1 &&
        utcDate.getUTCDate() === day
      ) {
        return utcDate;
      }
      return new Date(Number.NaN);
    }

    const parsed = new Date(trimmed);
    if (Number.isNaN(parsed.getTime())) {
      return parsed;
    }
    return new Date(
      Date.UTC(
        parsed.getUTCFullYear(),
        parsed.getUTCMonth(),
        parsed.getUTCDate()
      )
    );
  }

  return new Date(Number.NaN);
}

const inventorySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'GroceryItem',
      required: [true, 'Product reference is required'],
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [0, 'Quantity cannot be negative'],
      max: [MAX_QUANTITY, `Quantity cannot exceed ${MAX_QUANTITY}`],
      validate: {
        validator: Number.isFinite,
        message: 'Quantity must be a finite number',
      },
    },
    minimumStock: {
      type: Number,
      default: 0,
      min: [0, 'Minimum stock cannot be negative'],
      max: [MAX_QUANTITY, `Minimum stock cannot exceed ${MAX_QUANTITY}`],
      validate: {
        validator: Number.isFinite,
        message: 'Minimum stock must be a finite number',
      },
    },
    storageLocation: {
      type: String,
      required: [true, 'Storage location is required'],
      trim: true,
      enum: {
        values: STORAGE_LOCATIONS,
        message: `Storage location must be one of: ${STORAGE_LOCATIONS.join(', ')}`,
      },
    },
    purchasePrice: {
      type: Number,
      default: null,
      validate: {
        validator(value) {
          if (value === null || value === undefined) return true;
          return (
            typeof value === 'number' &&
            Number.isFinite(value) &&
            value >= 0 &&
            value <= MAX_PURCHASE_PRICE
          );
        },
        message: `Purchase price must be a non-negative number up to ${MAX_PURCHASE_PRICE}`,
      },
    },
    expiryDate: {
      type: Date,
      default: null,
      set: normalizeExpiryDate,
      validate: {
        validator(value) {
          if (value === null || value === undefined) return true;
          return value instanceof Date && !Number.isNaN(value.getTime());
        },
        message: 'Expiry date must be a valid date or null',
      },
    },
  },
  {
    timestamps: true,
  }
);

// Enforces one inventory record per user, product, and normalized date-only expiryDate
// (including at most one null-expiry record per user+product while allowing different products with null expiry)
inventorySchema.index(
  { userId: 1, productId: 1, expiryDate: 1 },
  { unique: true }
);

// Supports Phase 8 expiry alert queries scoped to user
inventorySchema.index({ userId: 1, expiryDate: 1 });

// Supports storage-location filtering scoped to user
inventorySchema.index({ userId: 1, storageLocation: 1 });

// Supports GroceryItem deletion referential-integrity checks
inventorySchema.index({ productId: 1 });

const Inventory =
  mongoose.models.Inventory || mongoose.model('Inventory', inventorySchema);

export default Inventory;
