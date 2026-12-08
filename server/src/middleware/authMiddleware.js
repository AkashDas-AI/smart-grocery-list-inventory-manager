import mongoose from 'mongoose';
import User from '../models/User.js';
import { getAuthConfig, verifyAccessToken } from '../config/auth.js';
import { AppError, asyncHandler } from '../utils/AppError.js';

/**
 * Extracts a Bearer token from the Authorization header.
 * @param {string | undefined} authHeader
 * @returns {string | null}
 */
function extractBearerToken(authHeader) {
  if (typeof authHeader !== 'string') {
    return null;
  }

  const parts = authHeader.trim().split(/\s+/);
  if (parts.length !== 2 || parts[0] !== 'Bearer' || !parts[1]) {
    return null;
  }

  return parts[1];
}

/**
 * Creates reusable JWT authentication middleware.
 * Distinguishes 401 unauthenticated requests from 500 server/DB errors.
 */
export function createAuthMiddleware({
  getConfig = getAuthConfig,
  UserModel = User,
} = {}) {
  return asyncHandler(async (req, _res, next) => {
    const token = extractBearerToken(req.headers.authorization);
    if (!token) {
      throw new AppError(
        'Authentication required. Provide a valid Bearer token.',
        401
      );
    }

    const authConfig = getConfig();

    let decoded;
    try {
      decoded = verifyAccessToken(token, authConfig);
    } catch (error) {
      if (error?.name === 'TokenExpiredError') {
        throw new AppError('Authentication token has expired.', 401);
      }
      throw new AppError('Invalid authentication token.', 401);
    }

    const userId = decoded?.sub;
    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      throw new AppError('Invalid authentication token payload.', 401);
    }

    const user = await UserModel.findById(userId);
    if (!user) {
      throw new AppError('Authenticated user no longer exists.', 401);
    }

    // Attach safe user representation only (never trust req.body ownership)
    req.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
    };

    next();
  });
}

export const protect = createAuthMiddleware();

export default protect;
