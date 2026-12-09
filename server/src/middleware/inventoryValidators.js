import { body, param, query } from 'express-validator';
import {
  STORAGE_LOCATIONS,
  MAX_QUANTITY,
  MAX_PURCHASE_PRICE,
  normalizeExpiryDate,
} from '../models/Inventory.js';
import {
  GROCERY_CATEGORIES,
  MAX_TAGS_COUNT,
} from '../models/GroceryItem.js';
import {
  TRANSACTION_TYPES,
  MAX_TRANSACTION_NOTE_LENGTH,
} from '../models/Transaction.js';
import {
  ALERT_FILTERS,
  INVENTORY_PRESETS,
  SORT_ALLOWLIST,
  normalizeTagsQuery,
} from '../services/inventoryQueryService.js';

export const ALLOWED_INVENTORY_CREATE_FIELDS = Object.freeze([
  'productId',
  'quantity',
  'minimumStock',
  'storageLocation',
  'purchasePrice',
  'expiryDate',
]);

export const ALLOWED_INVENTORY_UPDATE_FIELDS = Object.freeze([
  'quantity',
  'minimumStock',
  'storageLocation',
  'purchasePrice',
  'expiryDate',
]);

export const inventoryIdValidator = [
  param('id').isMongoId().withMessage('Invalid inventory ID format.'),
];

export const ALLOWED_INVENTORY_QUERY_PARAMS = Object.freeze([
  'search',
  'location',
  'category',
  'tags',
  'alert',
  'preset',
  'sort',
  'page',
  'limit',
]);

const paginationQueryValidators = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer.')
    .toInt(),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be an integer between 1 and 100.')
    .toInt(),
];

export const listInventoryValidator = [
  query().custom((queryObj) => {
    const keys = Object.keys(queryObj || {});
    const unsupported = keys.filter(
      (key) => !ALLOWED_INVENTORY_QUERY_PARAMS.includes(key)
    );
    if (unsupported.length > 0) {
      throw new Error(
        `Unsupported query parameters: ${unsupported.join(', ')}.`
      );
    }
    return true;
  }),
  ...paginationQueryValidators,
  query('search')
    .optional()
    .isString()
    .withMessage('Search query must be a string.')
    .trim()
    .isLength({ max: 100 })
    .withMessage('Search query cannot exceed 100 characters.'),
  query('location')
    .optional({ values: 'falsy' })
    .isIn(STORAGE_LOCATIONS)
    .withMessage(
      `Location must be one of: ${STORAGE_LOCATIONS.join(', ')}.`
    ),
  query('category')
    .optional({ values: 'falsy' })
    .isIn(GROCERY_CATEGORIES)
    .withMessage(
      `Category must be one of: ${GROCERY_CATEGORIES.join(', ')}.`
    ),
  query('tags')
    .optional({ values: 'falsy' })
    .custom((value) => {
      const parsed = normalizeTagsQuery(value);
      if (parsed.length > MAX_TAGS_COUNT) {
        throw new Error(`Cannot filter by more than ${MAX_TAGS_COUNT} tags.`);
      }
      if (parsed.some((tag) => tag.length > 40)) {
        throw new Error('Each tag filter cannot exceed 40 characters.');
      }
      return true;
    }),
  query('alert')
    .optional({ values: 'falsy' })
    .isIn(ALERT_FILTERS)
    .withMessage(`Alert filter must be one of: ${ALERT_FILTERS.join(', ')}.`),
  query('preset')
    .optional({ values: 'falsy' })
    .isIn(INVENTORY_PRESETS)
    .withMessage(`Preset must be one of: ${INVENTORY_PRESETS.join(', ')}.`),
  query('sort')
    .optional({ values: 'falsy' })
    .isIn(SORT_ALLOWLIST)
    .withMessage(`Sort must be one of: ${SORT_ALLOWLIST.join(', ')}.`),
];

function validateNonNegativeNumber(label, maxValue) {
  return (value) => {
    if (typeof value === 'boolean' || value === null || value === '') {
      throw new Error(`${label} must be a valid non-negative number.`);
    }
    const num = Number(value);
    if (!Number.isFinite(num) || num < 0 || num > maxValue) {
      throw new Error(`${label} must be between 0 and ${maxValue}.`);
    }
    return true;
  };
}

function validateNullablePrice(value) {
  if (value === null || value === undefined || value === '') {
    return true;
  }
  if (typeof value === 'boolean') {
    throw new Error('Purchase price must be a non-negative number or null.');
  }
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0 || num > MAX_PURCHASE_PRICE) {
    throw new Error(
      `Purchase price must be between 0 and ${MAX_PURCHASE_PRICE}.`
    );
  }
  return true;
}

function validateNullableExpiryDate(value) {
  if (value === null || value === undefined || value === '') {
    return true;
  }
  if (typeof value !== 'string' && !(value instanceof Date)) {
    throw new Error('Expiry date must be a valid ISO date string or null.');
  }
  const normalized = normalizeExpiryDate(value);
  if (!(normalized instanceof Date) || Number.isNaN(normalized.getTime())) {
    throw new Error('Expiry date must be a valid date.');
  }
  return true;
}

export const createInventoryValidator = [
  body('productId')
    .isMongoId()
    .withMessage('Valid productId is required.'),
  body('quantity')
    .exists({ checkNull: true })
    .withMessage('Quantity is required.')
    .custom(validateNonNegativeNumber('Quantity', MAX_QUANTITY)),
  body('minimumStock')
    .optional()
    .custom(validateNonNegativeNumber('Minimum stock', MAX_QUANTITY)),
  body('storageLocation')
    .isString()
    .withMessage('Storage location is required.')
    .trim()
    .isIn(STORAGE_LOCATIONS)
    .withMessage(
      `Storage location must be one of: ${STORAGE_LOCATIONS.join(', ')}.`
    ),
  body('purchasePrice').optional({ nullable: true }).custom(validateNullablePrice),
  body('expiryDate')
    .optional({ nullable: true })
    .custom(validateNullableExpiryDate),
];

export const updateInventoryValidator = [
  ...inventoryIdValidator,
  body().custom((bodyValue) => {
    if (!bodyValue || typeof bodyValue !== 'object' || Array.isArray(bodyValue)) {
      throw new Error('Request body must be a JSON object.');
    }
    const hasAllowedField = ALLOWED_INVENTORY_UPDATE_FIELDS.some((field) =>
      Object.prototype.hasOwnProperty.call(bodyValue, field)
    );
    if (!hasAllowedField) {
      throw new Error(
        `Provide at least one updatable field: ${ALLOWED_INVENTORY_UPDATE_FIELDS.join(', ')}.`
      );
    }
    return true;
  }),
  body('quantity')
    .optional()
    .custom(validateNonNegativeNumber('Quantity', MAX_QUANTITY)),
  body('minimumStock')
    .optional()
    .custom(validateNonNegativeNumber('Minimum stock', MAX_QUANTITY)),
  body('storageLocation')
    .optional()
    .isString()
    .withMessage('Storage location must be a string.')
    .trim()
    .isIn(STORAGE_LOCATIONS)
    .withMessage(
      `Storage location must be one of: ${STORAGE_LOCATIONS.join(', ')}.`
    ),
  body('purchasePrice').optional({ nullable: true }).custom(validateNullablePrice),
  body('expiryDate')
    .optional({ nullable: true })
    .custom(validateNullableExpiryDate),
];

export const ALLOWED_TRANSACTION_FIELDS = Object.freeze([
  'type',
  'quantity',
  'targetQuantity',
  'note',
]);

export const listInventoryTransactionsValidator = [
  ...inventoryIdValidator,
  ...paginationQueryValidators,
];

export const recordInventoryTransactionValidator = [
  ...inventoryIdValidator,
  body().custom((bodyValue) => {
    if (!bodyValue || typeof bodyValue !== 'object' || Array.isArray(bodyValue)) {
      throw new Error('Request body must be a JSON object.');
    }

    const keys = Object.keys(bodyValue);
    const unexpectedFields = keys.filter(
      (key) => !ALLOWED_TRANSACTION_FIELDS.includes(key)
    );
    if (unexpectedFields.length > 0) {
      throw new Error(
        `Unsupported request fields: ${unexpectedFields.join(', ')}.`
      );
    }

    if (bodyValue.type === 'ADJUST') {
      if (Object.prototype.hasOwnProperty.call(bodyValue, 'quantity')) {
        throw new Error(
          'ADJUST operations must provide targetQuantity rather than quantity.'
        );
      }
      if (!Object.prototype.hasOwnProperty.call(bodyValue, 'targetQuantity')) {
        throw new Error('ADJUST operations require targetQuantity.');
      }
    } else if (TRANSACTION_TYPES.includes(bodyValue.type)) {
      if (Object.prototype.hasOwnProperty.call(bodyValue, 'targetQuantity')) {
        throw new Error(
          `${bodyValue.type} operations must provide quantity rather than targetQuantity.`
        );
      }
      if (!Object.prototype.hasOwnProperty.call(bodyValue, 'quantity')) {
        throw new Error(`${bodyValue.type} operations require quantity.`);
      }
    }

    return true;
  }),
  body('type')
    .isString()
    .withMessage('Transaction type is required.')
    .trim()
    .isIn(TRANSACTION_TYPES)
    .withMessage(
      `Transaction type must be one of: ${TRANSACTION_TYPES.join(', ')}.`
    ),
  body('quantity')
    .optional()
    .custom((value) => {
      if (typeof value === 'boolean' || value === null || value === '') {
        throw new Error('Quantity must be a positive finite number.');
      }
      const num = Number(value);
      if (!Number.isFinite(num) || num <= 0 || num > MAX_QUANTITY) {
        throw new Error(
          `Quantity must be greater than 0 and at most ${MAX_QUANTITY}.`
        );
      }
      return true;
    }),
  body('targetQuantity')
    .optional()
    .custom(validateNonNegativeNumber('Target quantity', MAX_QUANTITY)),
  body('note')
    .optional({ nullable: true })
    .isString()
    .withMessage('Note must be a string.')
    .trim()
    .isLength({ max: MAX_TRANSACTION_NOTE_LENGTH })
    .withMessage(
      `Note cannot exceed ${MAX_TRANSACTION_NOTE_LENGTH} characters.`
    ),
];
