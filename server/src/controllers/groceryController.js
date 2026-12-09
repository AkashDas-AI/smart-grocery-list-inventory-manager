import mongoose from 'mongoose';
import GroceryItem, { normalizeBarcode, normalizeTags } from '../models/GroceryItem.js';
import { ALLOWED_GROCERY_FIELDS } from '../middleware/groceryValidators.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { sendSuccess } from '../utils/apiResponse.js';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;

function formatGroceryItem(item) {
  return {
    id: item._id.toString(),
    name: item.name,
    genericName: item.genericName ?? '',
    category: item.category,
    tags: Array.isArray(item.tags) ? item.tags : [],
    unit: item.unit,
    averageShelfLifeDays:
      item.averageShelfLifeDays === undefined ? null : item.averageShelfLifeDays,
    barcode: item.barcode ?? null,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function pickAllowedGroceryFields(source) {
  const payload = {};

  for (const field of ALLOWED_GROCERY_FIELDS) {
    if (!Object.prototype.hasOwnProperty.call(source, field)) {
      continue;
    }

    if (field === 'genericName') {
      payload.genericName =
        source.genericName === null || source.genericName === undefined
          ? ''
          : String(source.genericName).trim();
    } else if (field === 'tags') {
      payload.tags = normalizeTags(source.tags);
    } else if (field === 'averageShelfLifeDays') {
      payload.averageShelfLifeDays =
        source.averageShelfLifeDays === null ||
        source.averageShelfLifeDays === undefined ||
        source.averageShelfLifeDays === ''
          ? null
          : Number(source.averageShelfLifeDays);
    } else if (field === 'barcode') {
      payload.barcode = normalizeBarcode(source.barcode);
    } else {
      payload[field] =
        typeof source[field] === 'string' ? source[field].trim() : source[field];
    }
  }

  return payload;
}

/**
 * GET /api/v1/grocery-items
 * Lists shared catalogue items with pagination, optional category filter, and case-insensitive search.
 */
export const listGroceryItems = asyncHandler(async (req, res) => {
  const page = Number.isInteger(req.query.page) ? req.query.page : DEFAULT_PAGE;
  const limit = Number.isInteger(req.query.limit) ? req.query.limit : DEFAULT_LIMIT;
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  const category =
    typeof req.query.category === 'string' ? req.query.category.trim() : '';

  const filter = {};

  if (category) {
    filter.category = category;
  }

  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [
      { name: pattern },
      { genericName: pattern },
      { tags: pattern },
      { barcode: pattern },
    ];
  }

  const skip = (page - 1) * limit;

  const [items, totalItems] = await Promise.all([
    GroceryItem.find(filter).sort({ name: 1, createdAt: -1 }).skip(skip).limit(limit),
    GroceryItem.countDocuments(filter),
  ]);

  const totalPages = totalItems === 0 ? 0 : Math.ceil(totalItems / limit);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Grocery items retrieved successfully',
    data: {
      items: items.map(formatGroceryItem),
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
 * GET /api/v1/grocery-items/:id
 */
export const getGroceryItemById = asyncHandler(async (req, res) => {
  const item = await GroceryItem.findById(req.params.id);
  if (!item) {
    throw new AppError('Grocery item not found.', 404);
  }

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Grocery item retrieved successfully',
    data: {
      item: formatGroceryItem(item),
    },
  });
});

/**
 * POST /api/v1/grocery-items
 */
export const createGroceryItem = asyncHandler(async (req, res) => {
  const payload = pickAllowedGroceryFields(req.body);

  let item;
  try {
    item = await GroceryItem.create(payload);
  } catch (error) {
    if (error?.code === 11000) {
      throw new AppError(
        'A grocery item with this barcode already exists.',
        409
      );
    }
    throw error;
  }

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Grocery item created successfully',
    data: {
      item: formatGroceryItem(item),
    },
  });
});

/**
 * PATCH /api/v1/grocery-items/:id
 */
export const updateGroceryItem = asyncHandler(async (req, res) => {
  const updates = pickAllowedGroceryFields(req.body);

  let item;
  try {
    item = await GroceryItem.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { returnDocument: 'after', runValidators: true }
    );
  } catch (error) {
    if (error?.code === 11000) {
      throw new AppError(
        'A grocery item with this barcode already exists.',
        409
      );
    }
    throw error;
  }

  if (!item) {
    throw new AppError('Grocery item not found.', 404);
  }

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Grocery item updated successfully',
    data: {
      item: formatGroceryItem(item),
    },
  });
});

/**
 * DELETE /api/v1/grocery-items/:id
 * Enforces referential integrity against Inventory records once the Phase 7 Inventory model exists.
 */
export const deleteGroceryItem = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Phase 7 referential integrity guard: prevent deleting products still referenced by Inventory
  if (mongoose.models.Inventory) {
    const referencedCount = await mongoose.models.Inventory.countDocuments({
      productId: id,
    });
    if (referencedCount > 0) {
      throw new AppError(
        'Cannot delete grocery item because it is referenced by existing inventory records.',
        409
      );
    }
  }

  const deletedItem = await GroceryItem.findByIdAndDelete(id);
  if (!deletedItem) {
    throw new AppError('Grocery item not found.', 404);
  }

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Grocery item deleted successfully',
    data: {
      deletedId: deletedItem._id.toString(),
    },
  });
});
