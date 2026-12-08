import env from '../config/env.js';
import { AppError } from '../utils/AppError.js';

/**
 * Converts unmatched routes into a 404 AppError for centralized handling.
 */
export function notFoundHandler(req, _res, next) {
  next(new AppError(`Route not found: ${req.originalUrl}`, 404));
}

/**
 * Creates the final centralized Express error-handling middleware.
 * @param {{ nodeEnv: string }} [config]
 */
export function createErrorHandler(config = env) {
  return (err, _req, res, _next) => {
    const isProduction = config.nodeEnv === 'production';

    let statusCode =
      Number.isInteger(err?.statusCode) &&
      err.statusCode >= 400 &&
      err.statusCode < 600
        ? err.statusCode
        : 500;

    let message = err?.message || 'Internal server error';

    // Handle malformed JSON bodies from express.json()
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
      statusCode = 400;
      message = 'Invalid JSON payload in request body';
    } else if (err?.type === 'entity.too.large') {
      statusCode = 413;
      message = 'Request payload exceeds size limit';
    }

    // Log minimal error summary on server without exposing secrets/headers
    if (statusCode >= 500) {
      console.error(`[Error ${statusCode}] ${err?.message || 'Unexpected error'}`);
    }

    // In production, mask internal 5xx details and never include stack traces
    if (isProduction && statusCode >= 500) {
      message = 'Internal server error';
    }

    const payload = {
      success: false,
      message,
    };

    if (Array.isArray(err?.errors) && err.errors.length > 0) {
      payload.errors = err.errors;
    }

    if (!isProduction && err?.stack) {
      payload.stack = err.stack;
    }

    res.status(statusCode).json(payload);
  };
}

export const errorHandler = createErrorHandler();
