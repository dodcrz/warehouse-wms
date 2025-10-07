import { Router } from 'express';
import { ProductController } from '../controllers/product.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

// All product routes require authentication
router.use(authenticateToken);

// GET routes
router.get('/categories', ProductController.getCategories);
router.get('/low-stock', ProductController.getLowStockProducts);
router.get('/:id', ProductController.getProductById);
router.get('/', ProductController.getProducts);

// POST routes
router.post('/', ProductController.createProduct);

// PUT routes
router.put('/:id', ProductController.updateProduct);

// DELETE routes
router.delete('/:id', ProductController.deleteProduct);

export default router;