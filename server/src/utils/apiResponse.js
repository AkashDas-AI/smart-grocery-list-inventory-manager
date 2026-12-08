/**
 * Sends a standardized JSON success response.
 * Failure responses flow through AppError + centralized errorHandler.
 * @param {import('express').Response} res
 * @param {{ statusCode?: number, message: string, data?: unknown }} options
 */
export function sendSuccess(res, { statusCode = 200, message, data } = {}) {
  const payload = {
    success: true,
    message,
  };

  if (data !== undefined) {
    payload.data = data;
  }

  return res.status(statusCode).json(payload);
}

export default sendSuccess;
