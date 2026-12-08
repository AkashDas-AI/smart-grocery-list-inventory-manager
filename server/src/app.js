import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import env from './config/env.js';

/**
 * Creates and configures the Express application without binding a port,
 * allowing independent import for automated testing.
 */
export function createApp(config = env) {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: config.clientUrl,
      credentials: true,
    })
  );
  app.use(express.json());

  // Existing Phase 1 health check endpoint preserved
  app.get('/api/health', (_req, res) => {
    res.status(200).json({
      success: true,
      message: 'Smart Grocery List API is running',
    });
  });

  // 404 handler for unmatched routes
  app.use((req, res) => {
    res.status(404).json({
      success: false,
      message: `Route not found: ${req.originalUrl}`,
    });
  });

  // Basic error-handling foundation (extended in Phase 3 Task 2)
  app.use((err, _req, res, _next) => {
    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({
      success: false,
      message: err.message || 'Internal server error',
    });
  });

  return app;
}

const app = createApp();

export default app;
