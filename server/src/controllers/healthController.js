import { sendSuccess } from '../utils/apiResponse.js';

/**
 * Health check controller for monitoring and readiness probes.
 */
export function getHealth(_req, res) {
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Smart Grocery List API is running',
  });
}
