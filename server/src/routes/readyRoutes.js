import { Router } from 'express';
import { getReadiness } from '../controllers/healthController.js';

const router = Router();

router.get('/', getReadiness);

export default router;
