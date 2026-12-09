import Notification, {
  ALERT_TYPES,
  EXPIRING_SOON_WINDOW_DAYS,
} from '../models/Notification.js';
import Inventory, { normalizeExpiryDate } from '../models/Inventory.js';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Returns UTC midnight (YYYY-MM-DDT00:00:00.000Z) for the provided date.
 * @param {Date} [referenceDate]
 * @returns {Date}
 */
export function getUtcTodayStart(referenceDate = new Date()) {
  return new Date(
    Date.UTC(
      referenceDate.getUTCFullYear(),
      referenceDate.getUTCMonth(),
      referenceDate.getUTCDate()
    )
  );
}

function resolveProductMeta(inventory) {
  const populated =
    inventory.productId &&
    typeof inventory.productId === 'object' &&
    inventory.productId._id
      ? inventory.productId
      : null;

  return {
    productId: populated ? populated._id : inventory.productId,
    productName: populated?.name || 'Inventory item',
    unit: populated?.unit || 'units',
  };
}

/**
 * Evaluates active and inactive alert conditions for a single inventory record.
 * @param {object} inventory
 * @param {{ referenceDate?: Date }} [options]
 */
export function evaluateInventoryAlerts(
  inventory,
  { referenceDate = new Date() } = {}
) {
  const todayUtc = getUtcTodayStart(referenceDate);
  const todayMs = todayUtc.getTime();
  const soonCutoffMs = todayMs + EXPIRING_SOON_WINDOW_DAYS * MS_PER_DAY;

  const { productName, unit } = resolveProductMeta(inventory);
  const activeDescriptors = new Map();

  // 1. LOW_STOCK: quantity <= minimumStock (including minimumStock === 0 when quantity === 0)
  if (
    typeof inventory.quantity === 'number' &&
    typeof inventory.minimumStock === 'number' &&
    inventory.quantity <= inventory.minimumStock
  ) {
    activeDescriptors.set('LOW_STOCK', {
      title: `Low stock: ${productName}`,
      message: `${productName} is at ${inventory.quantity} ${unit} (minimum threshold: ${inventory.minimumStock} ${unit}).`,
    });
  }

  // 2. Expiry conditions (UTC date-only semantics; null expiryDate never triggers expiry alerts)
  const normalizedExpiry = normalizeExpiryDate(inventory.expiryDate);
  if (
    normalizedExpiry instanceof Date &&
    !Number.isNaN(normalizedExpiry.getTime())
  ) {
    const expiryMs = normalizedExpiry.getTime();
    const expiryLabel = normalizedExpiry.toISOString().slice(0, 10);

    if (expiryMs < todayMs) {
      activeDescriptors.set('EXPIRED', {
        title: `Expired: ${productName}`,
        message: `${productName} (${inventory.quantity} ${unit}) expired on ${expiryLabel}.`,
      });
    } else if (expiryMs >= todayMs && expiryMs <= soonCutoffMs) {
      const daysRemaining = Math.round((expiryMs - todayMs) / MS_PER_DAY);
      const timingText =
        daysRemaining === 0
          ? 'today'
          : daysRemaining === 1
            ? 'in 1 day'
            : `in ${daysRemaining} days`;

      activeDescriptors.set('EXPIRING_SOON', {
        title: `Expiring soon: ${productName}`,
        message: `${productName} (${inventory.quantity} ${unit}) expires ${timingText} (${expiryLabel}).`,
      });
    }
  }

  return activeDescriptors;
}

function buildSyncOperations({
  userId,
  inventory,
  existingByType,
  referenceDate,
}) {
  const ops = [];
  const activeDescriptors = evaluateInventoryAlerts(inventory, {
    referenceDate,
  });
  const { productId } = resolveProductMeta(inventory);
  const now = referenceDate;

  for (const type of ALERT_TYPES) {
    const existing = existingByType.get(type);
    const descriptor = activeDescriptors.get(type);

    if (descriptor) {
      if (!existing) {
        ops.push({
          insertOne: {
            document: {
              userId,
              inventoryId: inventory._id,
              productId,
              type,
              title: descriptor.title,
              message: descriptor.message,
              isActive: true,
              isRead: false,
              isDismissed: false,
              resolvedAt: null,
            },
          },
        });
      } else if (!existing.isActive) {
        // Reopen a previously resolved notification without creating duplicates
        ops.push({
          updateOne: {
            filter: { _id: existing._id, userId },
            update: {
              $set: {
                productId,
                title: descriptor.title,
                message: descriptor.message,
                isActive: true,
                isRead: false,
                isDismissed: false,
                resolvedAt: null,
              },
            },
          },
        });
      } else if (
        existing.title !== descriptor.title ||
        existing.message !== descriptor.message
      ) {
        // Refresh message/title while preserving isRead and isDismissed
        ops.push({
          updateOne: {
            filter: { _id: existing._id, userId },
            update: {
              $set: {
                productId,
                title: descriptor.title,
                message: descriptor.message,
              },
            },
          },
        });
      }
    } else if (existing && existing.isActive) {
      // Condition no longer applies -> resolve cleanly
      ops.push({
        updateOne: {
          filter: { _id: existing._id, userId },
          update: {
            $set: {
              isActive: false,
              isDismissed: false,
              resolvedAt: now,
            },
          },
        },
      });
    }
  }

  return ops;
}

/**
 * Idempotently synchronizes notifications for a single user-owned inventory record.
 * Uses 1 read + 1 bulkWrite (no N+1 queries).
 */
export async function syncAlertsForInventoryItem(
  inventory,
  {
    userId,
    referenceDate = new Date(),
    NotificationModel = Notification,
  } = {}
) {
  if (!inventory?._id || !userId) {
    return { operationsCount: 0 };
  }

  const existingDocs = await NotificationModel.find({
    userId,
    inventoryId: inventory._id,
  });

  const existingByType = new Map();
  for (const doc of existingDocs) {
    existingByType.set(doc.type, doc);
  }

  const ops = buildSyncOperations({
    userId,
    inventory,
    existingByType,
    referenceDate,
  });

  if (ops.length > 0) {
    await NotificationModel.bulkWrite(ops, { ordered: false });
  }

  return { operationsCount: ops.length };
}

/**
 * Idempotently synchronizes all inventory alerts for a single user and removes orphan notifications.
 * Uses 2 reads + 1 bulkWrite (plus orphan deleteMany if needed).
 */
export async function syncAlertsForUser(
  userId,
  {
    referenceDate = new Date(),
    InventoryModel = Inventory,
    NotificationModel = Notification,
  } = {}
) {
  if (!userId) {
    return { operationsCount: 0, orphansRemoved: 0 };
  }

  const [inventories, existingNotifications] = await Promise.all([
    InventoryModel.find({ userId }).populate('productId', 'name unit'),
    NotificationModel.find({ userId }),
  ]);

  const inventoryIdSet = new Set(inventories.map((inv) => inv._id.toString()));
  const existingByInventoryAndType = new Map();
  const orphanIds = [];

  for (const notif of existingNotifications) {
    const invKey = notif.inventoryId.toString();
    if (!inventoryIdSet.has(invKey)) {
      orphanIds.push(notif._id);
      continue;
    }
    if (!existingByInventoryAndType.has(invKey)) {
      existingByInventoryAndType.set(invKey, new Map());
    }
    existingByInventoryAndType.get(invKey).set(notif.type, notif);
  }

  const ops = [];
  for (const inventory of inventories) {
    const existingByType =
      existingByInventoryAndType.get(inventory._id.toString()) || new Map();
    ops.push(
      ...buildSyncOperations({
        userId,
        inventory,
        existingByType,
        referenceDate,
      })
    );
  }

  if (ops.length > 0) {
    await NotificationModel.bulkWrite(ops, { ordered: false });
  }

  let orphansRemoved = 0;
  if (orphanIds.length > 0) {
    const deleteResult = await NotificationModel.deleteMany({
      _id: { $in: orphanIds },
      userId,
    });
    orphansRemoved = deleteResult?.deletedCount ?? orphanIds.length;
  }

  return {
    operationsCount: ops.length,
    orphansRemoved,
  };
}

/**
 * Removes all notifications associated with a deleted user-owned inventory record.
 */
export async function removeAlertsForInventoryItem({
  userId,
  inventoryId,
  NotificationModel = Notification,
}) {
  if (!userId || !inventoryId) {
    return { deletedCount: 0 };
  }

  const result = await NotificationModel.deleteMany({
    userId,
    inventoryId,
  });

  return { deletedCount: result?.deletedCount ?? 0 };
}
