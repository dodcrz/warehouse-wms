import { Request, Response } from 'express';
import { InventoryService } from '../services/inventory.service';
import { AdjustStockDTO, TransferStockDTO } from '../types/inventory.types';

export class InventoryController {
  // GET /api/inventory/overview
  // Get inventory overview (total products, locations, stock, value)
  static async getInventoryOverview(req: Request, res: Response) {
    try {
      const overview = await InventoryService.getInventoryOverview();
      
      res.status(200).json({ 
        data: overview 
      });
    } catch (error: any) {
      console.error('Get inventory overview error:', error);
      res.status(400).json({ 
        error: error.message || 'Failed to fetch inventory overview' 
      });
    }
  }

  // GET /api/inventory/items
  // Get all inventory items (can filter by productId or locationId)
  static async getInventoryItems(req: Request, res: Response) {
    try {
      const productId = req.query.productId as string;
      const locationId = req.query.locationId as string;

      const items = await InventoryService.getInventoryItems(productId, locationId);
      
      res.status(200).json({ 
        data: items 
      });
    } catch (error: any) {
      console.error('Get inventory items error:', error);
      res.status(400).json({ 
        error: error.message || 'Failed to fetch inventory items' 
      });
    }
  }

  // GET /api/inventory/product/:productId
  // Get inventory by specific product
  static async getInventoryByProduct(req: Request, res: Response) {
    try {
      const { productId } = req.params;
      
      const inventory = await InventoryService.getInventoryByProduct(productId);
      
      res.status(200).json({ 
        data: inventory 
      });
    } catch (error: any) {
      console.error('Get inventory by product error:', error);
      res.status(404).json({ 
        error: error.message || 'Product not found' 
      });
    }
  }

  // POST /api/inventory/adjust
  // Adjust stock (receive, ship, adjust, damage, loss)
  static async adjustStock(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const data: AdjustStockDTO = req.body;

      // Validation
      if (!data.productId || !data.locationId || data.quantity === undefined || !data.type) {
        return res.status(400).json({ 
          error: 'Product ID, location ID, quantity, and type are required' 
        });
      }

      // Validate quantity is a number
      if (isNaN(data.quantity)) {
        return res.status(400).json({ 
          error: 'Quantity must be a valid number' 
        });
      }

      const result = await InventoryService.adjustStock(data, req.user.userId);

      res.status(200).json({
        message: 'Stock adjusted successfully',
        data: result
      });
    } catch (error: any) {
      console.error('Adjust stock error:', error);
      res.status(400).json({ 
        error: error.message || 'Failed to adjust stock' 
      });
    }
  }

  // POST /api/inventory/transfer
  // Transfer stock between locations
  static async transferStock(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const data: TransferStockDTO = req.body;

      // Validation
      if (!data.productId || !data.fromLocationId || !data.toLocationId || !data.quantity) {
        return res.status(400).json({ 
          error: 'Product ID, from location, to location, and quantity are required' 
        });
      }

      // Validate quantity
      if (isNaN(data.quantity) || data.quantity <= 0) {
        return res.status(400).json({ 
          error: 'Quantity must be a positive number' 
        });
      }

      const result = await InventoryService.transferStock(data, req.user.userId);

      res.status(200).json(result);
    } catch (error: any) {
      console.error('Transfer stock error:', error);
      res.status(400).json({ 
        error: error.message || 'Failed to transfer stock' 
      });
    }
  }

  // GET /api/inventory/movements
  // Get stock movement history
  static async getStockMovements(req: Request, res: Response) {
    try {
      const productId = req.query.productId as string;
      const limit = parseInt(req.query.limit as string) || 50;

      const movements = await InventoryService.getStockMovements(productId, limit);
      
      res.status(200).json({ 
        data: movements 
      });
    } catch (error: any) {
      console.error('Get stock movements error:', error);
      res.status(400).json({ 
        error: error.message || 'Failed to fetch stock movements' 
      });
    }
  }

  // GET /api/inventory/low-stock
  // Get low stock products
  static async getLowStockProducts(req: Request, res: Response) {
    try {
      const products = await InventoryService.getLowStockProducts();
      
      res.status(200).json({ 
        data: products 
      });
    } catch (error: any) {
      console.error('Get low stock products error:', error);
      res.status(400).json({ 
        error: error.message || 'Failed to fetch low stock products' 
      });
    }
  }
}