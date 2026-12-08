import { Router } from 'express';
import healthRoutes from './healthRoutes.js';
import readyRoutes from './readyRoutes.js';
import v1Router from './v1/index.js';

const apiRouter = Router();

// Preserve top-level /api/health and /api/ready compatibility
apiRouter.use('/health', healthRoutes);
apiRouter.use('/ready', readyRoutes);

// Versioned API base path (/api/v1/*)
apiRouter.use('/v1', v1Router);

export default apiRouter;
