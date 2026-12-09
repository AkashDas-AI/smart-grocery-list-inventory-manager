import { param, query } from 'express-validator';
import { ALERT_TYPES } from '../models/Notification.js';

export const ALLOWED_ALERT_QUERY_PARAMS = Object.freeze([
  'page',
  'limit',
  'type',
  'isRead',
  'isDismissed',
  'isActive',
]);

export const alertIdValidator = [
  param('id').isMongoId().withMessage('Invalid notification ID format.'),
];

function validateBooleanOrAll(fieldLabel) {
  return (value) => {
    if (value === 'true' || value === 'false' || value === 'all') {
      return true;
    }
    throw new Error(`${fieldLabel} filter must be true, false, or all.`);
  };
}

export const listAlertsValidator = [
  query().custom((queryObj) => {
    const keys = Object.keys(queryObj || {});
    const unsupported = keys.filter(
      (key) => !ALLOWED_ALERT_QUERY_PARAMS.includes(key)
    );
    if (unsupported.length > 0) {
      throw new Error(
        `Unsupported query parameters: ${unsupported.join(', ')}.`
      );
    }
    return true;
  }),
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
  query('type')
    .optional({ values: 'falsy' })
    .isIn(ALERT_TYPES)
    .withMessage(`Alert type must be one of: ${ALERT_TYPES.join(', ')}.`),
  query('isRead')
    .optional()
    .isIn(['true', 'false'])
    .withMessage('isRead filter must be true or false.'),
  query('isDismissed')
    .optional()
    .custom(validateBooleanOrAll('isDismissed')),
  query('isActive')
    .optional()
    .custom(validateBooleanOrAll('isActive')),
];
