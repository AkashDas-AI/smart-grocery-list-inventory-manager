import { Router } from 'express';
import healthRoutes from '../healthRoutes.js';
import readyRoutes from '../readyRoutes.js';
import authRoutes from '../authRoutes.js';
import groceryRoutes from '../groceryRoutes.js';
import inventoryRoutes from '../inventoryRoutes.js';
import alertRoutes from '../alertRoutes.js';
import dashboardRoutes from '../dashboardRoutes.js';

const v1Router = Router();

// Versioned liveness & readiness endpoints (/api/v1/health, /api/v1/ready)
v1Router.use('/health', healthRoutes);
v1Router.use('/ready', readyRoutes);

// Authentication routes (/api/v1/auth/*)
v1Router.use('/auth', authRoutes);

// Reusable GroceryItem catalogue routes (/api/v1/grocery-items/*)
v1Router.use('/grocery-items', groceryRoutes);

// User-owned Inventory stock routes (/api/v1/inventory/*)
v1Router.use('/inventory', inventoryRoutes);

// User-owned Alert & Notification routes (/api/v1/alerts/*)
v1Router.use('/alerts', alertRoutes);

// User-owned Dashboard summary routes (/api/v1/dashboard/*)
v1Router.use('/dashboard', dashboardRoutes);

// Future feature routers:
// v1Router.use('/shopping-lists', shoppingListRoutes);

export default v1Router;
