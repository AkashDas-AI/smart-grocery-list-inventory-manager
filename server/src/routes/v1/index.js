import { Router } from 'express';
import healthRoutes from '../healthRoutes.js';
import readyRoutes from '../readyRoutes.js';
import authRoutes from '../authRoutes.js';
import groceryRoutes from '../groceryRoutes.js';

const v1Router = Router();

// Versioned liveness & readiness endpoints (/api/v1/health, /api/v1/ready)
v1Router.use('/health', healthRoutes);
v1Router.use('/ready', readyRoutes);

// Authentication routes (/api/v1/auth/*)
v1Router.use('/auth', authRoutes);

// Reusable GroceryItem catalogue routes (/api/v1/grocery-items/*)
v1Router.use('/grocery-items', groceryRoutes);

// Future Phase 7–9 feature routers will be registered here:
// v1Router.use('/inventory', inventoryRoutes);
// v1Router.use('/shopping-lists', shoppingListRoutes);
// v1Router.use('/alerts', alertRoutes);
// v1Router.use('/dashboard', dashboardRoutes);

export default v1Router;
