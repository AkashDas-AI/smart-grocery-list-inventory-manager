import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import env from './config/env.js';
import { AppError } from './utils/AppError.js';
import apiRouter from './routes/index.js';
import {
  notFoundHandler,
  createErrorHandler,
} from './middleware/errorMiddleware.js';

/**
 * Creates and configures the Express application without binding a port,
 * allowing independent import for automated testing.
 */
export function createApp(config = env) {
  const app = express();

  // 1. Security HTTP headers
  app.use(helmet());

  // 2. Origin-restricted CORS (no unrestricted wildcard; no credentials before auth)
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || origin === config.clientUrl) {
          return callback(null, true);
        }
        return callback(new AppError('Origin not allowed by CORS policy', 403));
      },
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  // 3. JSON body parsing with explicit size limit
  app.use(express.json({ limit: '10kb' }));

  // 4. Centralized API routes (/api/health & /api/v1/*)
  app.use('/api', apiRouter);

  // 5. Unmatched route handler
  app.use(notFoundHandler);

  // 6. Centralized error handler (must be final middleware)
  app.use(createErrorHandler(config));

  return app;
}

const app = createApp();

export default app;
