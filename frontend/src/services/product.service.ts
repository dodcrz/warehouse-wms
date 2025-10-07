import { apiService } from './api.service';
//import { Product } from '../types/product.types';

export const productService = {
  // Get all products
  async getProducts(params?: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    isActive?: boolean;
  }) {
    return await apiService.get('/products' + (params ? '?' + new URLSearchParams(params as any).toString() : ''));
  },

  // Get single product
  async getProduct(id: string) {
    return await apiService.get(`/products/${id}`);
  },

  // Create product
  async createProduct(data: any) {
    return await apiService.post('/products', data);
  },

  // Update product
  async updateProduct(id: string, data: any) {
    return await apiService.put(`/products/${id}`, data);
  },

  // Delete product
  async deleteProduct(id: string) {
    return await apiService.delete(`/products/${id}`);
  },

  // Get categories
  async getCategories() {
    return await apiService.get('/products/categories');
  },

  // Get low stock products
  async getLowStockProducts() {
    return await apiService.get('/products/low-stock');
  }
};