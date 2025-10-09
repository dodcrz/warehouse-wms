import { Router } from 'express';
import { OrderController } from '../controllers/order.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

// All order routes require authentication
router.use(authenticateToken);

// GET routes
router.get('/stats', OrderController.getOrderStats);
router.get('/:id', OrderController.getOrderById);
router.get('/', OrderController.getOrders);

// POST routes
router.post('/', OrderController.createOrder);
router.post('/process', OrderController.processOrder);

// PUT routes
router.put('/:id', OrderController.updateOrder);

// DELETE routes
router.delete('/:id', OrderController.deleteOrder);

export default router;