import { Request, Response } from 'express';
import { ProductService } from '../services/product.service';
import { CreateProductDTO, UpdateProductDTO } from '../types/product.type';

export class ProductController {
  // POST /api/products
  static async createProduct(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const data: CreateProductDTO = req.body;

      // Validation
      if (!data.sku || !data.name || !data.category) {
        return res.status(400).json({ 
          error: 'SKU, name, and category are required' 
        });
      }

      if (data.unitPrice < 0 || data.costPrice < 0) {
        return res.status(400).json({ 
          error: 'Prices cannot be negative' 
        });
      }

      const product = await ProductService.createProduct(data, req.user.userId);

      res.status(201).json({
        message: 'Product created successfully',
        data: product
      });
    } catch (error: any) {
      console.error('Create product error:', error);
      res.status(400).json({ 
        error: error.message || 'Failed to create product' 
      });
    }
  }

  // GET /api/products
  static async getProducts(req: Request, res: Response) {
    try {
      const query = {
        page: parseInt(req.query.page as string) || 1,
        limit: parseInt(req.query.limit as string) || 10,
        search: req.query.search as string,
        category: req.query.category as string,
        isActive: req.query.isActive === 'true' ? true : req.query.isActive === 'false' ? false : undefined,
        sortBy: req.query.sortBy as string || 'createdAt',
        sortOrder: (req.query.sortOrder as 'asc' | 'desc') || 'desc'
      };

      const result = await ProductService.getProducts(query);

      res.status(200).json({
        data: result.products,
        pagination: result.pagination
      });
    } catch (error: any) {
      console.error('Get products error:', error);
      res.status(400).json({ 
        error: error.message || 'Failed to fetch products' 
      });
    }
  }

  // GET /api/products/:id
  static async getProductById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const product = await ProductService.getProductById(id);

      res.status(200).json({
        data: product
      });
    } catch (error: any) {
      console.error('Get product error:', error);
      res.status(404).json({ 
        error: error.message || 'Product not found' 
      });
    }
  }

  // PUT /api/products/:id
  static async updateProduct(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const { id } = req.params;
      const data: UpdateProductDTO = req.body;

      if (data.unitPrice !== undefined && data.unitPrice < 0) {
        return res.status(400).json({ error: 'Unit price cannot be negative' });
      }

      if (data.costPrice !== undefined && data.costPrice < 0) {
        return res.status(400).json({ error: 'Cost price cannot be negative' });
      }

      const product = await ProductService.updateProduct(id, data, req.user.userId);

      res.status(200).json({
        message: 'Product updated successfully',
        data: product
      });
    } catch (error: any) {
      console.error('Update product error:', error);
      res.status(400).json({ 
        error: error.message || 'Failed to update product' 
      });
    }
  }

  // DELETE /api/products/:id
  static async deleteProduct(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const { id } = req.params;
      const result = await ProductService.deleteProduct(id, req.user.userId);

      res.status(200).json(result);
    } catch (error: any) {
      console.error('Delete product error:', error);
      res.status(400).json({ 
        error: error.message || 'Failed to delete product' 
      });
    }
  }

  // GET /api/products/categories
  static async getCategories(req: Request, res: Response) {
    try {
      const categories = await ProductService.getCategories();

      res.status(200).json({
        data: categories
      });
    } catch (error: any) {
      console.error('Get categories error:', error);
      res.status(400).json({ 
        error: error.message || 'Failed to fetch categories' 
      });
    }
  }

  // GET /api/products/low-stock
  static async getLowStockProducts(req: Request, res: Response) {
    try {
      const products = await ProductService.getLowStockProducts();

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