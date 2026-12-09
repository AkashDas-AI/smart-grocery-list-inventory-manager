import { Router } from 'express';
import {
  listInventoryItems,
  getInventoryItemById,
  createInventoryItem,
  updateInventoryItem,
  deleteInventoryItem,
  listInventoryTransactions,
  recordInventoryTransaction,
} from '../controllers/inventoryController.js';
import {
  inventoryIdValidator,
  listInventoryValidator,
  createInventoryValidator,
  updateInventoryValidator,
  listInventoryTransactionsValidator,
  recordInventoryTransactionValidator,
} from '../middleware/inventoryValidators.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

// All inventory routes require authentication and scope queries to req.user.id
router.use(protect);

router
  .route('/')
  .get(listInventoryValidator, validateRequest, listInventoryItems)
  .post(createInventoryValidator, validateRequest, createInventoryItem);

router
  .route('/:id')
  .get(inventoryIdValidator, validateRequest, getInventoryItemById)
  .patch(updateInventoryValidator, validateRequest, updateInventoryItem)
  .delete(inventoryIdValidator, validateRequest, deleteInventoryItem);

router
  .route('/:id/transactions')
  .get(
    listInventoryTransactionsValidator,
    validateRequest,
    listInventoryTransactions
  )
  .post(
    recordInventoryTransactionValidator,
    validateRequest,
    recordInventoryTransaction
  );

export default router;
