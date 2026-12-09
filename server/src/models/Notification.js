import mongoose from 'mongoose';

export const ALERT_TYPES = Object.freeze([
  'LOW_STOCK',
  'EXPIRING_SOON',
  'EXPIRED',
]);

export const EXPIRING_SOON_WINDOW_DAYS = 3;

const notificationSchema = new mongoose.Schema(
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
      required: [true, 'Alert type is required'],
      trim: true,
      enum: {
        values: ALERT_TYPES,
        message: `Alert type must be one of: ${ALERT_TYPES.join(', ')}`,
      },
    },
    title: {
      type: String,
      required: [true, 'Notification title is required'],
      trim: true,
      maxlength: [140, 'Notification title cannot exceed 140 characters'],
    },
    message: {
      type: String,
      required: [true, 'Notification message is required'],
      trim: true,
      maxlength: [400, 'Notification message cannot exceed 400 characters'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    isDismissed: {
      type: Boolean,
      default: false,
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Canonical duplicate-prevention index: one notification record per (userId, inventoryId, type)
notificationSchema.index(
  { userId: 1, inventoryId: 1, type: 1 },
  { unique: true }
);

// Supports fast user-scoped active/unread notification queries
notificationSchema.index({
  userId: 1,
  isActive: 1,
  isDismissed: 1,
  isRead: 1,
  createdAt: -1,
});

// Supports fast cleanup when an inventory record is deleted
notificationSchema.index({ inventoryId: 1 });

const Notification =
  mongoose.models.Notification ||
  mongoose.model('Notification', notificationSchema);

export default Notification;
