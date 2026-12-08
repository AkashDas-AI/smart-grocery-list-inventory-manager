import { validationResult } from 'express-validator';
import { AppError } from '../utils/AppError.js';

/**
 * Collects express-validator results and forwards a 400 AppError if invalid.
 */
export function validateRequest(req, _res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const formattedErrors = result.array().map((err) => ({
    field: err.path,
    message: err.msg,
  }));

  const error = new AppError(
    formattedErrors[0]?.message || 'Validation failed',
    400
  );
  error.errors = formattedErrors;
  return next(error);
}

export default validateRequest;
