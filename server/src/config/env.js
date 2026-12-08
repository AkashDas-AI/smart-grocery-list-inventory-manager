import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_NODE_ENVS = ['development', 'test', 'production'];

// Load root .env if present (falls back gracefully when omitted)
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

/**
 * Validates a MongoDB connection URI without ever exposing credentials in errors.
 * @param {string} uri
 * @returns {string}
 */
export function validateMongoUri(uri) {
  if (typeof uri !== 'string' || !uri.trim()) {
    throw new Error('MONGO_URI is not configured. Set MONGO_URI in your environment.');
  }

  const trimmed = uri.trim();
  if (!trimmed.startsWith('mongodb://') && !trimmed.startsWith('mongodb+srv://')) {
    throw new Error(
      'Invalid MONGO_URI format. Expected a mongodb:// or mongodb+srv:// connection string.'
    );
  }

  let parsed;
  try {
    if (trimmed.startsWith('mongodb://')) {
      const match = trimmed.match(/^mongodb:\/\/([^/?#]+)(.*)$/);
      if (!match) {
        throw new Error('Missing authority');
      }
      const authority = match[1];
      const rest = match[2] || '';
      const atIdx = authority.lastIndexOf('@');
      const userInfo = atIdx !== -1 ? authority.slice(0, atIdx + 1) : '';
      const hostsPart = atIdx !== -1 ? authority.slice(atIdx + 1) : authority;
      const hosts = hostsPart.split(',');
      if (hosts.length === 0 || hosts.some((h) => !h.trim())) {
        throw new Error('Empty host in list');
      }
      parsed = new URL(`mongodb://${userInfo}${hosts[0]}${rest}`);
    } else {
      parsed = new URL(trimmed);
    }
  } catch {
    throw new Error(
      'Invalid MONGO_URI format. Connection string could not be parsed.'
    );
  }

  if (!parsed.hostname) {
    throw new Error('Invalid MONGO_URI format. Missing database host.');
  }

  return trimmed;
}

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

  const rawMongoUri = source.MONGO_URI;
  const mongoUri =
    rawMongoUri !== undefined && rawMongoUri.trim() !== ''
      ? validateMongoUri(rawMongoUri)
      : '';

  return Object.freeze({
    nodeEnv,
    port,
    clientUrl: parsedClientUrl.origin,
    mongoUri,
  });
}

export const env = validateEnv(process.env);

export default env;
