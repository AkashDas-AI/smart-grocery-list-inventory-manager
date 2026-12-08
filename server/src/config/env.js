import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_NODE_ENVS = ['development', 'test', 'production'];

// Load root .env if present (falls back gracefully when omitted)
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

/**
 * Validates and normalizes environment configuration from a source object.
 * @param {Record<string, string | undefined>} source
 */
export function validateEnv(source = process.env) {
  const nodeEnv = source.NODE_ENV || 'development';
  if (!ALLOWED_NODE_ENVS.includes(nodeEnv)) {
    throw new Error(
      `Invalid NODE_ENV "${nodeEnv}". Expected one of: ${ALLOWED_NODE_ENVS.join(', ')}.`
    );
  }

  const rawPort = source.PORT;
  const port = rawPort === undefined || rawPort === '' ? 5000 : Number(rawPort);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(
      `Invalid PORT "${rawPort}". Expected an integer between 1 and 65535.`
    );
  }

  const clientUrl = source.CLIENT_URL || 'http://localhost:5173';
  let parsedClientUrl;
  try {
    parsedClientUrl = new URL(clientUrl);
  } catch {
    throw new Error(
      `Invalid CLIENT_URL "${clientUrl}". Expected a valid http or https URL.`
    );
  }
  if (!['http:', 'https:'].includes(parsedClientUrl.protocol)) {
    throw new Error(
      `Invalid CLIENT_URL "${clientUrl}". Protocol must be http or https.`
    );
  }

  // Reserved for Phase 4 (MongoDB Atlas connection) — not connected in Phase 3
  const mongoUri = source.MONGO_URI || '';

  return Object.freeze({
    nodeEnv,
    port,
    clientUrl: parsedClientUrl.origin,
    mongoUri,
  });
}

export const env = validateEnv(process.env);

export default env;
