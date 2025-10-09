import { Request, Response } from 'express';
import { OrderService } from '../services/order.service';
import { CreateOrderDTO, UpdateOrderDTO, ProcessOrderDTO } from '../types/order.types';

export class OrderController {
  // POST /api/orders
  static async createOrder(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const data: CreateOrderDTO = req.body;

      // Validation
      if (!data.type || !data.items || data.items.length === 0) {
        return res.status(400).json({ 
          error: 'Order type and items are required' 
        });
      }

      const order = await OrderService.createOrder(data, req.user.userId);

      res.status(201).json({
        message: 'Order created successfully',
        data: order
      });
    } catch (error: any) {
      console.error('Create order error:', error);
      res.status(400).json({ 
        error: error.message || 'Failed to create order' 
      });
    }
  }

  // GET /api/orders
  static async getOrders(req: Request, res: Response) {
    try {
      const query = {
        page: parseInt(req.query.page as string) || 1,
        limit: parseInt(req.query.limit as string) || 10,
        search: req.query.search as string,
        type: req.query.type as string,
        status: req.query.status as string,
        startDate: req.query.startDate as string,
        endDate: req.query.endDate as string,
        sortBy: req.query.sortBy as string || 'createdAt',
        sortOrder: (req.query.sortOrder as 'asc' | 'desc') || 'desc'
      };

      const result = await OrderService.getOrders(query);

      res.status(200).json({
        data: result.orders,
        pagination: result.pagination
      });
    } catch (error: any) {
      console.error('Get orders error:', error);
      res.status(400).json({ 
        error: error.message || 'Failed to fetch orders' 
      });
    }
  }

  // GET /api/orders/stats
  static async getOrderStats(req: Request, res: Response) {
    try {
      const stats = await OrderService.getOrderStats();
      res.status(200).json({ data: stats });
    } catch (error: any) {
      console.error('Get order stats error:', error);
      res.status(400).json({ 
        error: error.message || 'Failed to fetch order statistics' 
      });
    }
  }

  // GET /api/orders/:id
  static async getOrderById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const order = await OrderService.getOrderById(id);

      res.status(200).json({
        data: order
      });
    } catch (error: any) {
      console.error('Get order error:', error);
      res.status(404).json({ 
        error: error.message || 'Order not found' 
      });
    }
  }

  // PUT /api/orders/:id
  static async updateOrder(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const { id } = req.params;
      const data: UpdateOrderDTO = req.body;

      const order = await OrderService.updateOrder(id, data, req.user.userId);

      res.status(200).json({
        message: 'Order updated successfully',
        data: order
      });
    } catch (error: any) {
      console.error('Update order error:', error);
      res.status(400).json({ 
        error: error.message || 'Failed to update order' 
      });
    }
  }

  // POST /api/orders/process
  static async processOrder(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const data: ProcessOrderDTO = req.body;

      if (!data.orderId || !data.action) {
        return res.status(400).json({ 
          error: 'Order ID and action are required' 
        });
      }

      const order = await OrderService.processOrder(data, req.user.userId);

      res.status(200).json({
        message: `Order ${data.action.toLowerCase()}ed successfully`,
        data: order
      });
    } catch (error: any) {
      console.error('Process order error:', error);
      res.status(400).json({ 
        error: error.message || 'Failed to process order' 
      });
    }
  }

  // DELETE /api/orders/:id
  static async deleteOrder(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const { id } = req.params;
      const result = await OrderService.deleteOrder(id, req.user.userId);

      res.status(200).json(result);
    } catch (error: any) {
      console.error('Delete order error:', error);
      res.status(400).json({ 
        error: error.message || 'Failed to delete order' 
      });
    }
  }
}