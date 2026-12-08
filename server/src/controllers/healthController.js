import { getConnectionState } from '../config/database.js';
import { sendSuccess } from '../utils/apiResponse.js';

/**
 * Liveness check controller for monitoring and process probes.
 */
export function getHealth(_req, res) {
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Smart Grocery List API is running',
  });
}

/**
 * Readiness check controller reporting MongoDB connection availability.
 */
export function getReadiness(_req, res) {
  const { readyState, status } = getConnectionState();

  if (readyState === 1) {
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Database connection is ready',
      data: { database: status },
    });
  }

  return res.status(503).json({
    success: false,
    message: 'Database connection is not ready',
    data: { database: status },
  });
}
