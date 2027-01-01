import { Router } from 'express';
import { createFood, deleteFood, getFood, listFoods, updateFood } from '../controllers/foodController.js';
import { optionalAuth, requireAdmin, requireAuth } from '../middleware/auth.js';

const router = Router();
router.get('/', optionalAuth, listFoods);
router.get('/:id', getFood);
router.post('/', requireAuth, requireAdmin, createFood);
router.put('/:id', requireAuth, requireAdmin, updateFood);
router.delete('/:id', requireAuth, requireAdmin, deleteFood);
export default router;
