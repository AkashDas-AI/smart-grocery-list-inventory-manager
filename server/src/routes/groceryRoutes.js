import { Router } from 'express';
import {
  listGroceryItems,
  getGroceryItemById,
  createGroceryItem,
  updateGroceryItem,
  deleteGroceryItem,
} from '../controllers/groceryController.js';
import {
  listGroceryItemsValidator,
  groceryItemIdValidator,
  createGroceryItemValidator,
  updateGroceryItemValidator,
} from '../middleware/groceryValidators.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

// Shared catalogue policy: all authenticated users may access catalogue CRUD
router.use(protect);

router
  .route('/')
  .get(listGroceryItemsValidator, validateRequest, listGroceryItems)
  .post(createGroceryItemValidator, validateRequest, createGroceryItem);

router
  .route('/:id')
  .get(groceryItemIdValidator, validateRequest, getGroceryItemById)
  .patch(updateGroceryItemValidator, validateRequest, updateGroceryItem)
  .delete(groceryItemIdValidator, validateRequest, deleteGroceryItem);

export default router;
