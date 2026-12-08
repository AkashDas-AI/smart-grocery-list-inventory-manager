import mongoose from 'mongoose';
import env, { validateMongoUri } from './env.js';

const READY_STATE_LABELS = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

let pendingConnection = null;

/**
 * Returns a sanitized snapshot of the current Mongoose connection state.
 */
export function getConnectionState() {
  const { readyState, host, name } = mongoose.connection;
  return {
    readyState,
    status: READY_STATE_LABELS[readyState] || 'unknown',
    host: host || null,
    name: name || null,
  };
}

/**
 * Establishes a MongoDB connection via Mongoose without auto-connecting on import.
 * Safe against repeated or concurrent calls when already connected/connecting.
 * @param {string} [uri]
 */
export async function connectDB(uri = env.mongoUri) {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (pendingConnection) {
    return pendingConnection;
  }

  const validatedUri = validateMongoUri(uri);

  pendingConnection = mongoose
    .connect(validatedUri, {
      serverSelectionTimeoutMS: 10000,
    })
    .then((mongooseInstance) => {
      const { host, name } = mongooseInstance.connection;
      console.log(`MongoDB connected: ${host}/${name}`);
      return mongooseInstance.connection;
    })
    .catch((error) => {
      const category = error?.name || 'DatabaseConnectionError';
      throw new Error(`Database connection failed (${category}). Verify MONGO_URI and Atlas network access.`);
    })
    .finally(() => {
      pendingConnection = null;
    });

  return pendingConnection;
}

/**
 * Cleanly closes the active Mongoose connection if open.
 */
export async function disconnectDB() {
  if (mongoose.connection.readyState === 0) {
    return;
  }

  await mongoose.disconnect();
  console.log('MongoDB disconnected cleanly.');
}
