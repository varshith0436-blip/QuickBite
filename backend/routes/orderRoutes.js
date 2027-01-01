import { Router } from 'express';
import { createOrder, getOrder, getStats, listMyOrders, listOrders, updateOrderStatus } from '../controllers/orderController.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

const router = Router();
router.post('/', requireAuth, createOrder);
router.get('/my-orders', requireAuth, listMyOrders);
router.get('/admin/stats', requireAuth, requireAdmin, getStats);
router.get('/', requireAuth, requireAdmin, listOrders);
router.get('/:id', requireAuth, getOrder);
router.patch('/:id/status', requireAuth, requireAdmin, updateOrderStatus);
export default router;
