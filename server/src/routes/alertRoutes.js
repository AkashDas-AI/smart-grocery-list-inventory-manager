import { Router } from 'express';
import {
  listAlerts,
  getUnreadAlertCount,
  markAlertAsRead,
  dismissAlert,
} from '../controllers/alertController.js';
import {
  alertIdValidator,
  listAlertsValidator,
} from '../middleware/alertValidators.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

// All notification routes require authentication and scope queries to req.user.id
router.use(protect);

router.get('/', listAlertsValidator, validateRequest, listAlerts);
router.get('/unread-count', getUnreadAlertCount);
router.patch('/:id/read', alertIdValidator, validateRequest, markAlertAsRead);
router.patch('/:id/dismiss', alertIdValidator, validateRequest, dismissAlert);

export default router;
