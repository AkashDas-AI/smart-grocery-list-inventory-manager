import User from '../models/User.js';
import { signAccessToken } from '../config/auth.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { sendSuccess } from '../utils/apiResponse.js';

function formatSafeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
  };
}

/**
 * POST /api/v1/auth/register
 */
export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new AppError('An account with this email already exists.', 409);
  }

  let user;
  try {
    user = await User.create({ name, email, password });
  } catch (error) {
    if (error?.code === 11000) {
      throw new AppError('An account with this email already exists.', 409);
    }
    throw error;
  }

  const token = signAccessToken(user._id.toString());

  return sendSuccess(res, {
    statusCode: 201,
    message: 'User registered successfully',
    data: {
      user: formatSafeUser(user),
      token,
    },
  });
});

/**
 * POST /api/v1/auth/login
 */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  const isPasswordValid = user ? await user.comparePassword(password) : false;

  if (!user || !isPasswordValid) {
    throw new AppError('Invalid email or password.', 401);
  }

  const token = signAccessToken(user._id.toString());

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Login successful',
    data: {
      user: formatSafeUser(user),
      token,
    },
  });
});

/**
 * GET /api/v1/auth/me
 */
export const getCurrentUser = asyncHandler(async (req, res) => {
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Authenticated user retrieved',
    data: {
      user: req.user,
    },
  });
});
