import { Router } from 'express';
import { InventoryController } from '../controllers/inventory.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

// All inventory routes require authentication
router.use(authenticateToken);

// GET - Get inventory overview (total products, locations, stock, value)
router.get('/overview', InventoryController.getInventoryOverview);

// GET - Get all inventory items (can filter by productId or locationId)
router.get('/items', InventoryController.getInventoryItems);

// GET - Get inventory by specific product
router.get('/product/:productId', InventoryController.getInventoryByProduct);

// POST - Adjust stock (receive, ship, adjust, damage, loss)
router.post('/adjust', InventoryController.adjustStock);

// POST - Transfer stock between locations
router.post('/transfer', InventoryController.transferStock);

// GET - Get stock movement history
router.get('/movements', InventoryController.getStockMovements);

// GET - Get low stock products
router.get('/low-stock', InventoryController.getLowStockProducts);

export default router;