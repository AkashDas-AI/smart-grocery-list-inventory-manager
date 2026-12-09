import { Router } from 'express';
import { getDashboardSummary } from '../controllers/dashboardController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

// All dashboard endpoints require authentication and scope data to req.user.id
router.use(protect);

router.get('/summary', getDashboardSummary);

export default router;
