import mongoose from 'mongoose';
import { MAX_QUANTITY } from './Inventory.js';

export const TRANSACTION_TYPES = Object.freeze([
  'ADD',
  'CONSUME',
  'RESTOCK',
  'ADJUST',
  'EXPIRED_REMOVAL',
]);

export const MAX_TRANSACTION_NOTE_LENGTH = 300;

const transactionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
    },
    inventoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Inventory',
      required: [true, 'Inventory reference is required'],
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'GroceryItem',
      required: [true, 'Product reference is required'],
    },
    type: {
      type: String,
      required: [true, 'Transaction type is required'],
      trim: true,
      enum: {
        values: TRANSACTION_TYPES,
        message: `Transaction type must be one of: ${TRANSACTION_TYPES.join(', ')}`,
      },
    },
    quantityChange: {
      type: Number,
      required: [true, 'Quantity change is required'],
      max: [MAX_QUANTITY, `Quantity change cannot exceed ${MAX_QUANTITY}`],
      validate: {
        validator(value) {
          return typeof value === 'number' && Number.isFinite(value) && value > 0;
        },
        message: 'Quantity change must be a positive finite number',
      },
    },
    previousQuantity: {
      type: Number,
      required: [true, 'Previous quantity is required'],
      min: [0, 'Previous quantity cannot be negative'],
      max: [MAX_QUANTITY, `Previous quantity cannot exceed ${MAX_QUANTITY}`],
      validate: {
        validator: Number.isFinite,
        message: 'Previous quantity must be a finite number',
      },
    },
    newQuantity: {
      type: Number,
      required: [true, 'New quantity is required'],
      min: [0, 'New quantity cannot be negative'],
      max: [MAX_QUANTITY, `New quantity cannot exceed ${MAX_QUANTITY}`],
      validate: {
        validator: Number.isFinite,
        message: 'New quantity must be a finite number',
      },
    },
    note: {
      type: String,
      trim: true,
      maxlength: [
        MAX_TRANSACTION_NOTE_LENGTH,
        `Note cannot exceed ${MAX_TRANSACTION_NOTE_LENGTH} characters`,
      ],
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Supports chronological movement history scoped to user
transactionSchema.index({ userId: 1, createdAt: -1 });

// Supports chronological movement history for a specific inventory record
transactionSchema.index({ inventoryId: 1, createdAt: -1 });

const Transaction =
  mongoose.models.Transaction ||
  mongoose.model('Transaction', transactionSchema);

export default Transaction;
