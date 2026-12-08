import jwt from 'jsonwebtoken';
import './env.js';

const DEFAULT_JWT_EXPIRES_IN = '1d';
const MIN_SECRET_LENGTH = 16;

/**
 * Validates and returns JWT authentication configuration without exposing secrets.
 * @param {Record<string, string | undefined>} [source]
 */
export function validateAuthConfig(source = process.env) {
  const rawSecret = source.JWT_SECRET;
  if (typeof rawSecret !== 'string' || rawSecret.trim().length < MIN_SECRET_LENGTH) {
    throw new Error(
      `JWT_SECRET is missing or too short. Expected at least ${MIN_SECRET_LENGTH} characters.`
    );
  }

  const rawExpiresIn = source.JWT_EXPIRES_IN;
  const expiresIn =
    typeof rawExpiresIn === 'string' && rawExpiresIn.trim()
      ? rawExpiresIn.trim()
      : DEFAULT_JWT_EXPIRES_IN;

  return Object.freeze({
    jwtSecret: rawSecret.trim(),
    jwtExpiresIn: expiresIn,
  });
}

export function getAuthConfig() {
  return validateAuthConfig(process.env);
}

/**
 * Signs an access token for an authenticated user ID.
 * @param {string} userId
 * @param {{ jwtSecret: string, jwtExpiresIn: string }} [config]
 */
export function signAccessToken(userId, config = getAuthConfig()) {
  if (!userId) {
    throw new Error('Cannot sign JWT without a user identifier.');
  }

  return jwt.sign({ sub: String(userId) }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });
}

/**
 * Verifies a JWT access token and returns its decoded payload.
 * @param {string} token
 * @param {{ jwtSecret: string }} [config]
 */
export function verifyAccessToken(token, config = getAuthConfig()) {
  return jwt.verify(token, config.jwtSecret);
}
