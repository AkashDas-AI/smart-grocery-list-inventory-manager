import { body, param, query } from 'express-validator';
import {
  GROCERY_CATEGORIES,
  GROCERY_UNITS,
  MAX_SHELF_LIFE_DAYS,
  MAX_TAGS_COUNT,
} from '../models/GroceryItem.js';

export const ALLOWED_GROCERY_FIELDS = Object.freeze([
  'name',
  'genericName',
  'category',
  'tags',
  'unit',
  'averageShelfLifeDays',
  'barcode',
]);

export const groceryItemIdValidator = [
  param('id').isMongoId().withMessage('Invalid grocery item ID format.'),
];

export const listGroceryItemsValidator = [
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
  query('search')
    .optional()
    .isString()
    .withMessage('Search query must be a string.')
    .trim()
    .isLength({ max: 100 })
    .withMessage('Search query cannot exceed 100 characters.'),
  query('category')
    .optional({ values: 'falsy' })
    .isIn(GROCERY_CATEGORIES)
    .withMessage(`Category must be one of: ${GROCERY_CATEGORIES.join(', ')}.`),
];

function validateTagsArray(value) {
  if (!Array.isArray(value)) {
    throw new Error('Tags must be an array of strings.');
  }
  if (value.length > MAX_TAGS_COUNT) {
    throw new Error(`Cannot assign more than ${MAX_TAGS_COUNT} tags.`);
  }
  for (const tag of value) {
    if (typeof tag !== 'string') {
      throw new Error('Each tag must be a string.');
    }
    if (tag.trim().length > 40) {
      throw new Error('Each tag cannot exceed 40 characters.');
    }
  }
  return true;
}

function validateShelfLife(value) {
  if (value === null || value === undefined || value === '') {
    return true;
  }
  if (typeof value === 'boolean' || !Number.isInteger(Number(value))) {
    throw new Error(
      `Average shelf life must be an integer between 0 and ${MAX_SHELF_LIFE_DAYS} days.`
    );
  }
  const num = Number(value);
  if (num < 0 || num > MAX_SHELF_LIFE_DAYS) {
    throw new Error(
      `Average shelf life must be between 0 and ${MAX_SHELF_LIFE_DAYS} days.`
    );
  }
  return true;
}

function validateBarcodeValue(value) {
  if (value === null || value === undefined) {
    return true;
  }
  if (typeof value !== 'string') {
    throw new Error('Barcode must be a string or null.');
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return true;
  }
  if (trimmed.length < 3 || trimmed.length > 64) {
    throw new Error('Barcode must be between 3 and 64 characters.');
  }
  return true;
}

export const createGroceryItemValidator = [
  body('name')
    .isString()
    .withMessage('Product name is required.')
    .trim()
    .notEmpty()
    .withMessage('Product name is required.')
    .isLength({ min: 2, max: 120 })
    .withMessage('Product name must be between 2 and 120 characters.'),
  body('genericName')
    .optional({ nullable: true })
    .isString()
    .withMessage('Generic name must be a string.')
    .trim()
    .isLength({ max: 100 })
    .withMessage('Generic name cannot exceed 100 characters.'),
  body('category')
    .isString()
    .withMessage('Category is required.')
    .trim()
    .isIn(GROCERY_CATEGORIES)
    .withMessage(`Category must be one of: ${GROCERY_CATEGORIES.join(', ')}.`),
  body('unit')
    .isString()
    .withMessage('Unit is required.')
    .trim()
    .isIn(GROCERY_UNITS)
    .withMessage(`Unit must be one of: ${GROCERY_UNITS.join(', ')}.`),
  body('tags').optional().custom(validateTagsArray),
  body('averageShelfLifeDays').optional({ nullable: true }).custom(validateShelfLife),
  body('barcode').optional({ nullable: true }).custom(validateBarcodeValue),
];

export const updateGroceryItemValidator = [
  ...groceryItemIdValidator,
  body().custom((bodyValue) => {
    if (!bodyValue || typeof bodyValue !== 'object' || Array.isArray(bodyValue)) {
      throw new Error('Request body must be a JSON object.');
    }
    const hasAllowedField = ALLOWED_GROCERY_FIELDS.some((field) =>
      Object.prototype.hasOwnProperty.call(bodyValue, field)
    );
    if (!hasAllowedField) {
      throw new Error(
        `Provide at least one updatable field: ${ALLOWED_GROCERY_FIELDS.join(', ')}.`
      );
    }
    return true;
  }),
  body('name')
    .optional()
    .isString()
    .withMessage('Product name must be a string.')
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage('Product name must be between 2 and 120 characters.'),
  body('genericName')
    .optional({ nullable: true })
    .isString()
    .withMessage('Generic name must be a string.')
    .trim()
    .isLength({ max: 100 })
    .withMessage('Generic name cannot exceed 100 characters.'),
  body('category')
    .optional()
    .isString()
    .withMessage('Category must be a string.')
    .trim()
    .isIn(GROCERY_CATEGORIES)
    .withMessage(`Category must be one of: ${GROCERY_CATEGORIES.join(', ')}.`),
  body('unit')
    .optional()
    .isString()
    .withMessage('Unit must be a string.')
    .trim()
    .isIn(GROCERY_UNITS)
    .withMessage(`Unit must be one of: ${GROCERY_UNITS.join(', ')}.`),
  body('tags').optional().custom(validateTagsArray),
  body('averageShelfLifeDays').optional({ nullable: true }).custom(validateShelfLife),
  body('barcode').optional({ nullable: true }).custom(validateBarcodeValue),
];
