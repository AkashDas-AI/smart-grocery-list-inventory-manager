import mongoose from 'mongoose';
import Inventory, {
  MAX_QUANTITY,
  normalizeExpiryDate,
} from '../models/Inventory.js';
import GroceryItem from '../models/GroceryItem.js';
import Transaction from '../models/Transaction.js';
import {
  syncAlertsForInventoryItem,
  removeAlertsForInventoryItem,
} from '../services/alertService.js';
import {
  queryUserInventory,
  normalizeTagsQuery,
} from '../services/inventoryQueryService.js';

async function safeSyncAlerts(task) {
  try {
    await task();
  } catch (error) {
    console.error(`[AlertSync] ${error?.message || 'Alert synchronization failed'}`);
  }
}
import {
  ALLOWED_INVENTORY_CREATE_FIELDS,
  ALLOWED_INVENTORY_UPDATE_FIELDS,
} from '../middleware/inventoryValidators.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { sendSuccess } from '../utils/apiResponse.js';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;
const PRODUCT_POPULATE_FIELDS =
  'name genericName category tags unit averageShelfLifeDays barcode';

function formatInventoryItem(doc) {
  const populatedProduct =
    doc.productDoc && typeof doc.productDoc === 'object' && doc.productDoc._id
      ? doc.productDoc
      : doc.productId && typeof doc.productId === 'object' && doc.productId._id
        ? doc.productId
        : null;

  return {
    id: doc._id.toString(),
    userId: doc.userId.toString(),
    productId: populatedProduct
      ? populatedProduct._id.toString()
      : doc.productId.toString(),
    product: populatedProduct
      ? {
          id: populatedProduct._id.toString(),
          name: populatedProduct.name,
          genericName: populatedProduct.genericName ?? '',
          category: populatedProduct.category,
          tags: Array.isArray(populatedProduct.tags)
            ? populatedProduct.tags
            : [],
          unit: populatedProduct.unit,
          averageShelfLifeDays:
            populatedProduct.averageShelfLifeDays ?? null,
          barcode: populatedProduct.barcode ?? null,
        }
      : null,
    quantity: doc.quantity,
    minimumStock: doc.minimumStock,
    storageLocation: doc.storageLocation,
    purchasePrice:
      doc.purchasePrice === undefined ? null : doc.purchasePrice,
    expiryDate: doc.expiryDate
      ? doc.expiryDate.toISOString().slice(0, 10)
      : null,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

function pickAllowedInventoryFields(source, allowedFields) {
  const payload = {};

  for (const field of allowedFields) {
    if (!Object.prototype.hasOwnProperty.call(source, field)) {
      continue;
    }

    if (field === 'quantity' || field === 'minimumStock') {
      payload[field] = Number(source[field]);
    } else if (field === 'purchasePrice') {
      payload.purchasePrice =
        source.purchasePrice === null ||
        source.purchasePrice === undefined ||
        source.purchasePrice === ''
          ? null
          : Number(source.purchasePrice);
    } else if (field === 'expiryDate') {
      payload.expiryDate = normalizeExpiryDate(source.expiryDate);
    } else if (field === 'storageLocation') {
      payload.storageLocation = String(source.storageLocation).trim();
    } else {
      payload[field] = source[field];
    }
  }

  return payload;
}

/**
 * GET /api/v1/inventory
 * Lists the authenticated user's inventory with search, filters, presets, sorting, pagination, and global summary counts.
 */
export const listInventoryItems = asyncHandler(async (req, res) => {
  const page = Number.isInteger(req.query.page) ? req.query.page : DEFAULT_PAGE;
  const limit = Number.isInteger(req.query.limit) ? req.query.limit : DEFAULT_LIMIT;
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  const location =
    typeof req.query.location === 'string' ? req.query.location.trim() : '';
  const category =
    typeof req.query.category === 'string' ? req.query.category.trim() : '';
  const tags = normalizeTagsQuery(req.query.tags);
  const alert = typeof req.query.alert === 'string' ? req.query.alert.trim() : '';
  const preset =
    typeof req.query.preset === 'string' ? req.query.preset.trim() : '';
  const sort = typeof req.query.sort === 'string' ? req.query.sort.trim() : '';

  const { rawItems, totalItems, summary } = await queryUserInventory({
    userId: req.user.id,
    page,
    limit,
    search,
    location,
    category,
    tags,
    alert,
    preset,
    sort,
  });

  const totalPages = totalItems === 0 ? 0 : Math.ceil(totalItems / limit);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Inventory items retrieved successfully',
    data: {
      items: rawItems.map(formatInventoryItem),
      pagination: {
        page,
        limit,
        totalItems,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
      summary,
    },
  });
});

/**
 * GET /api/v1/inventory/:id
 */
export const getInventoryItemById = asyncHandler(async (req, res) => {
  const item = await Inventory.findOne({
    _id: req.params.id,
    userId: req.user.id,
  }).populate('productId', PRODUCT_POPULATE_FIELDS);

  if (!item) {
    throw new AppError('Inventory item not found.', 404);
  }

  await safeSyncAlerts(() =>
    syncAlertsForInventoryItem(item, { userId: req.user.id })
  );

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Inventory item retrieved successfully',
    data: {
      item: formatInventoryItem(item),
    },
  });
});

/**
 * POST /api/v1/inventory
 */
export const createInventoryItem = asyncHandler(async (req, res) => {
  const payload = pickAllowedInventoryFields(
    req.body,
    ALLOWED_INVENTORY_CREATE_FIELDS
  );

  const productExists = await GroceryItem.findById(payload.productId).select(
    '_id'
  );
  if (!productExists) {
    throw new AppError('Referenced grocery item not found.', 404);
  }

  payload.userId = req.user.id;

  let item;
  try {
    item = await Inventory.create(payload);
  } catch (error) {
    if (error?.code === 11000) {
      throw new AppError(
        'An inventory record for this product and expiry date already exists.',
        409
      );
    }
    throw error;
  }

  await item.populate('productId', PRODUCT_POPULATE_FIELDS);
  await safeSyncAlerts(() =>
    syncAlertsForInventoryItem(item, { userId: req.user.id })
  );

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Inventory item created successfully',
    data: {
      item: formatInventoryItem(item),
    },
  });
});

/**
 * PATCH /api/v1/inventory/:id
 */
export const updateInventoryItem = asyncHandler(async (req, res) => {
  const updates = pickAllowedInventoryFields(
    req.body,
    ALLOWED_INVENTORY_UPDATE_FIELDS
  );

  let item;
  try {
    item = await Inventory.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { $set: updates },
      { returnDocument: 'after', runValidators: true }
    ).populate('productId', PRODUCT_POPULATE_FIELDS);
  } catch (error) {
    if (error?.code === 11000) {
      throw new AppError(
        'An inventory record for this product and expiry date already exists.',
        409
      );
    }
    throw error;
  }

  if (!item) {
    throw new AppError('Inventory item not found.', 404);
  }

  await safeSyncAlerts(() =>
    syncAlertsForInventoryItem(item, { userId: req.user.id })
  );

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Inventory item updated successfully',
    data: {
      item: formatInventoryItem(item),
    },
  });
});

/**
 * DELETE /api/v1/inventory/:id
 */
export const deleteInventoryItem = asyncHandler(async (req, res) => {
  const deletedItem = await Inventory.findOneAndDelete({
    _id: req.params.id,
    userId: req.user.id,
  });

  if (!deletedItem) {
    throw new AppError('Inventory item not found.', 404);
  }

  await safeSyncAlerts(() =>
    removeAlertsForInventoryItem({
      userId: req.user.id,
      inventoryId: deletedItem._id,
    })
  );

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Inventory item deleted successfully',
    data: {
      deletedId: deletedItem._id.toString(),
    },
  });
});

function formatTransaction(tx) {
  return {
    id: tx._id.toString(),
    userId: tx.userId.toString(),
    inventoryId: tx.inventoryId.toString(),
    productId: tx.productId.toString(),
    type: tx.type,
    quantityChange: tx.quantityChange,
    previousQuantity: tx.previousQuantity,
    newQuantity: tx.newQuantity,
    note: tx.note ?? '',
    createdAt: tx.createdAt,
    updatedAt: tx.updatedAt,
  };
}

function computeQuantityChange({ type, previousQuantity, quantity, targetQuantity }) {
  if (type === 'ADD' || type === 'RESTOCK') {
    const nextQuantity = previousQuantity + quantity;
    if (nextQuantity > MAX_QUANTITY) {
      throw new AppError(
        `Resulting quantity cannot exceed ${MAX_QUANTITY}.`,
        400
      );
    }
    return {
      newQuantity: nextQuantity,
      quantityChange: quantity,
    };
  }

  if (type === 'CONSUME' || type === 'EXPIRED_REMOVAL') {
    if (quantity > previousQuantity) {
      throw new AppError(
        'Insufficient stock: cannot reduce quantity below zero.',
        400
      );
    }
    return {
      newQuantity: previousQuantity - quantity,
      quantityChange: quantity,
    };
  }

  if (type === 'ADJUST') {
    if (targetQuantity === previousQuantity) {
      throw new AppError(
        'Target quantity must differ from current quantity.',
        400
      );
    }
    return {
      newQuantity: targetQuantity,
      quantityChange: Math.abs(targetQuantity - previousQuantity),
    };
  }

  throw new AppError('Unsupported transaction type.', 400);
}

function isUnsupportedReplicaSetError(error) {
  const message = String(error?.message || '');
  return (
    error?.code === 20 ||
    message.includes('Transaction numbers are only allowed on a replica set') ||
    message.includes('replica set')
  );
}

/**
 * GET /api/v1/inventory/:id/transactions
 * Lists chronological stock movement history for a user-owned inventory record.
 */
export const listInventoryTransactions = asyncHandler(async (req, res) => {
  const inventory = await Inventory.findOne({
    _id: req.params.id,
    userId: req.user.id,
  }).select('_id');

  if (!inventory) {
    throw new AppError('Inventory item not found.', 404);
  }

  const page = Number.isInteger(req.query.page) ? req.query.page : DEFAULT_PAGE;
  const limit = Number.isInteger(req.query.limit) ? req.query.limit : DEFAULT_LIMIT;
  const skip = (page - 1) * limit;

  const filter = {
    userId: req.user.id,
    inventoryId: inventory._id,
  };

  const [transactions, totalItems] = await Promise.all([
    Transaction.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Transaction.countDocuments(filter),
  ]);

  const totalPages = totalItems === 0 ? 0 : Math.ceil(totalItems / limit);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Inventory transactions retrieved successfully',
    data: {
      transactions: transactions.map(formatTransaction),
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
 * POST /api/v1/inventory/:id/transactions
 * Atomically updates inventory quantity and records an immutable Transaction audit entry.
 */
export const recordInventoryTransaction = asyncHandler(async (req, res) => {
  const { type } = req.body;
  const quantity =
    req.body.quantity !== undefined ? Number(req.body.quantity) : undefined;
  const targetQuantity =
    req.body.targetQuantity !== undefined
      ? Number(req.body.targetQuantity)
      : undefined;
  const note =
    typeof req.body.note === 'string' ? req.body.note.trim() : '';

  const session = await mongoose.startSession();
  let updatedInventory = null;
  let createdTransaction = null;

  try {
    await session.withTransaction(async () => {
      const inventory = await Inventory.findOne({
        _id: req.params.id,
        userId: req.user.id,
      }).session(session);

      if (!inventory) {
        throw new AppError('Inventory item not found.', 404);
      }

      const previousQuantity = inventory.quantity;
      const { newQuantity, quantityChange } = computeQuantityChange({
        type,
        previousQuantity,
        quantity,
        targetQuantity,
      });

      inventory.quantity = newQuantity;
      updatedInventory = await inventory.save({ session });

      const [tx] = await Transaction.create(
        [
          {
            userId: req.user.id,
            inventoryId: inventory._id,
            productId: inventory.productId,
            type,
            quantityChange,
            previousQuantity,
            newQuantity,
            note,
          },
        ],
        { session }
      );
      createdTransaction = tx;
    });
  } catch (error) {
    if (isUnsupportedReplicaSetError(error)) {
      throw new AppError(
        'Atomic inventory transactions require a MongoDB replica set.',
        503
      );
    }
    throw error;
  } finally {
    await session.endSession();
  }

  await updatedInventory.populate('productId', PRODUCT_POPULATE_FIELDS);
  await safeSyncAlerts(() =>
    syncAlertsForInventoryItem(updatedInventory, { userId: req.user.id })
  );

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Inventory transaction recorded successfully',
    data: {
      inventory: formatInventoryItem(updatedInventory),
      transaction: formatTransaction(createdTransaction),
    },
  });
});
