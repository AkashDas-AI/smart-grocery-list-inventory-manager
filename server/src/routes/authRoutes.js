import { Router } from 'express';
import {
  register,
  login,
  getCurrentUser,
} from '../controllers/authController.js';
import {
  registerValidator,
  loginValidator,
} from '../middleware/authValidators.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/register', registerValidator, validateRequest, register);
router.post('/login', loginValidator, validateRequest, login);
router.get('/me', protect, getCurrentUser);

export default router;
