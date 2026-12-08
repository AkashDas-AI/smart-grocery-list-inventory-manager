import path from 'path';
import { fileURLToPath } from 'url';
import env from './config/env.js';
import { getAuthConfig } from './config/auth.js';
import { connectDB, disconnectDB } from './config/database.js';
import app from './app.js';

const __filename = fileURLToPath(import.meta.url);

let activeServer = null;
let isShuttingDown = false;

/**
 * Coordinates MongoDB connection and HTTP server startup.
 */
export async function startServer({
  config = env,
  application = app,
  connect = connectDB,
  validateAuth = getAuthConfig,
} = {}) {
  const isProduction = config.nodeEnv === 'production';

  if (isProduction) {
    try {
      validateAuth();
    } catch (error) {
      console.error(`Startup aborted: ${error.message}`);
      process.exit(1);
    }

    if (!config.mongoUri) {
      console.error('Startup aborted: MONGO_URI is required in production mode.');
      process.exit(1);
    }

    try {
      await connect(config.mongoUri);
    } catch (error) {
      console.error(`Startup aborted: ${error.message}`);
      process.exit(1);
    }
  } else if (config.mongoUri) {
    try {
      await connect(config.mongoUri);
    } catch (error) {
      console.warn(
        `Warning: ${error.message} Starting server in degraded mode (database unavailable).`
      );
    }
  } else {
    console.warn(
      'Warning: MONGO_URI is not configured. Starting server in degraded mode (database unavailable).'
    );
  }

  return new Promise((resolve, reject) => {
    const server = application.listen(config.port, () => {
      activeServer = server;
      console.log(
        `Server running in ${config.nodeEnv} mode on port ${config.port}`
      );
      resolve(server);
    });

    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        console.error(`Startup failed: port ${config.port} is already in use.`);
      } else if (error.code === 'EACCES') {
        console.error(
          `Startup failed: insufficient privileges for port ${config.port}.`
        );
      } else {
        console.error(`Server startup error: ${error.message}`);
      }
      reject(error);
      process.exit(1);
    });
  });
}

/**
 * Gracefully closes the HTTP server and disconnects Mongoose.
 */
export async function shutdown(signal, { disconnect = disconnectDB } = {}) {
  if (isShuttingDown) return;
  isShuttingDown = true;

  console.log(`${signal} received. Shutting down server and database...`);

  const forceTimer = setTimeout(() => {
    console.error('Graceful shutdown timed out. Forcing exit.');
    process.exit(1);
  }, 10000);
  forceTimer.unref();

  try {
    if (activeServer) {
      await new Promise((resolve, reject) => {
        activeServer.close((err) => {
          if (err) return reject(err);
          activeServer = null;
          return resolve();
        });
      });
      console.log('HTTP server closed.');
    }

    await disconnect();
    clearTimeout(forceTimer);
    process.exit(0);
  } catch (error) {
    clearTimeout(forceTimer);
    const category = error?.name || 'ShutdownError';
    console.error(`Graceful shutdown error (${category}).`);
    process.exit(1);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

const isDirectExecution =
  process.argv[1] && path.resolve(process.argv[1]) === __filename;

if (isDirectExecution) {
  startServer().catch((error) => {
    console.error(`Fatal startup error: ${error?.message || 'Unknown error'}`);
    process.exit(1);
  });
}
