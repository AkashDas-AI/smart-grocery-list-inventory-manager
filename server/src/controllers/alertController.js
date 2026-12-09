import Notification from '../models/Notification.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { sendSuccess } from '../utils/apiResponse.js';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;
const PRODUCT_POPULATE_FIELDS = 'name category unit';
const INVENTORY_POPULATE_FIELDS =
  'quantity minimumStock storageLocation expiryDate';

function formatAlert(doc) {
  const populatedProduct =
    doc.productId && typeof doc.productId === 'object' && doc.productId._id
      ? doc.productId
      : null;
  const populatedInventory =
    doc.inventoryId &&
    typeof doc.inventoryId === 'object' &&
    doc.inventoryId._id
      ? doc.inventoryId
      : null;

  return {
    id: doc._id.toString(),
    userId: doc.userId.toString(),
    inventoryId: populatedInventory
      ? populatedInventory._id.toString()
      : doc.inventoryId.toString(),
    productId: populatedProduct
      ? populatedProduct._id.toString()
      : doc.productId.toString(),
    product: populatedProduct
      ? {
          id: populatedProduct._id.toString(),
          name: populatedProduct.name,
          category: populatedProduct.category,
          unit: populatedProduct.unit,
        }
      : null,
    inventory: populatedInventory
      ? {
          id: populatedInventory._id.toString(),
          quantity: populatedInventory.quantity,
          minimumStock: populatedInventory.minimumStock,
          storageLocation: populatedInventory.storageLocation,
          expiryDate: populatedInventory.expiryDate
            ? populatedInventory.expiryDate.toISOString().slice(0, 10)
            : null,
        }
      : null,
    type: doc.type,
    title: doc.title,
    message: doc.message,
    isActive: Boolean(doc.isActive),
    isRead: Boolean(doc.isRead),
    isDismissed: Boolean(doc.isDismissed),
    resolvedAt: doc.resolvedAt ?? null,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

/**
 * GET /api/v1/alerts
 * Lists notifications scoped exclusively to req.user.id with allowlisted filters and pagination.
 */
export const listAlerts = asyncHandler(async (req, res) => {
  const page = Number.isInteger(req.query.page) ? req.query.page : DEFAULT_PAGE;
  const limit = Number.isInteger(req.query.limit) ? req.query.limit : DEFAULT_LIMIT;
  const skip = (page - 1) * limit;

  const filter = { userId: req.user.id };

  if (req.query.isActive !== 'all') {
    filter.isActive = req.query.isActive === 'false' ? false : true;
  }

  if (req.query.isDismissed !== 'all') {
    filter.isDismissed = req.query.isDismissed === 'true' ? true : false;
  }

  if (req.query.isRead === 'true') {
    filter.isRead = true;
  } else if (req.query.isRead === 'false') {
    filter.isRead = false;
  }

  if (typeof req.query.type === 'string' && req.query.type.trim()) {
    filter.type = req.query.type.trim();
  }

  const [alerts, totalItems] = await Promise.all([
    Notification.find(filter)
      .populate('productId', PRODUCT_POPULATE_FIELDS)
      .populate('inventoryId', INVENTORY_POPULATE_FIELDS)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Notification.countDocuments(filter),
  ]);

  const totalPages = totalItems === 0 ? 0 : Math.ceil(totalItems / limit);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Notifications retrieved successfully',
    data: {
      alerts: alerts.map(formatAlert),
      pagination: {
        page,
        limit,
        totalItems,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    },
  });
});

/**
 * GET /api/v1/alerts/unread-count
 * Returns unread and total active non-dismissed notification counts for req.user.id.
 */
export const getUnreadAlertCount = asyncHandler(async (req, res) => {
  const baseFilter = {
    userId: req.user.id,
    isActive: true,
    isDismissed: false,
  };

  const [unreadCount, activeCount] = await Promise.all([
    Notification.countDocuments({ ...baseFilter, isRead: false }),
    Notification.countDocuments(baseFilter),
  ]);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Notification counts retrieved successfully',
    data: {
      unreadCount,
      activeCount,
    },
  });
});

/**
 * PATCH /api/v1/alerts/:id/read
 * Marks a user-owned notification as read without resolving the underlying alert condition.
 */
export const markAlertAsRead = asyncHandler(async (req, res) => {
  const alert = await Notification.findOneAndUpdate(
    { _id: req.params.id, userId: req.user.id },
    { $set: { isRead: true } },
    { returnDocument: 'after' }
  )
    .populate('productId', PRODUCT_POPULATE_FIELDS)
    .populate('inventoryId', INVENTORY_POPULATE_FIELDS);

  if (!alert) {
    throw new AppError('Notification not found.', 404);
  }

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Notification marked as read',
    data: {
      alert: formatAlert(alert),
    },
  });
});

/**
 * PATCH /api/v1/alerts/:id/dismiss
 * Dismisses a user-owned notification without deleting it or resolving its active condition.
 */
export const dismissAlert = asyncHandler(async (req, res) => {
  const alert = await Notification.findOneAndUpdate(
    { _id: req.params.id, userId: req.user.id },
    { $set: { isDismissed: true, isRead: true } },
    { returnDocument: 'after' }
  )
    .populate('productId', PRODUCT_POPULATE_FIELDS)
    .populate('inventoryId', INVENTORY_POPULATE_FIELDS);

  if (!alert) {
    throw new AppError('Notification not found.', 404);
  }

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Notification dismissed',
    data: {
      alert: formatAlert(alert),
    },
  });
});
