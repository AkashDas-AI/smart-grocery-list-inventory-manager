import { Router } from 'express';
import healthRoutes from './healthRoutes.js';
import v1Router from './v1/index.js';

const apiRouter = Router();

// Preserve top-level /api/health compatibility for monitoring & Vite proxy
apiRouter.use('/health', healthRoutes);

// Versioned API base path (/api/v1/*)
apiRouter.use('/v1', v1Router);

export default apiRouter;
