import { Router } from 'express';
import healthRoutes from '../healthRoutes.js';

const v1Router = Router();

// Versioned health endpoint (/api/v1/health)
v1Router.use('/health', healthRoutes);

// Future Phase 5–9 feature routers will be registered here:
// v1Router.use('/auth', authRoutes);
// v1Router.use('/grocery', groceryRoutes);
// v1Router.use('/inventory', inventoryRoutes);
// v1Router.use('/shopping-lists', shoppingListRoutes);
// v1Router.use('/alerts', alertRoutes);
// v1Router.use('/dashboard', dashboardRoutes);

export default v1Router;
