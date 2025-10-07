import { apiService } from './api.service';

export const inventoryService = {
  // Locations
  async getLocations(isActive?: boolean) {
    const query = isActive !== undefined ? `?isActive=${isActive}` : '';
    return await apiService.get(`/locations${query}`);
  },

  async getLocation(id: string) {
    return await apiService.get(`/locations/${id}`);
  },

  async createLocation(data: any) {
    return await apiService.post('/locations', data);
  },

  async updateLocation(id: string, data: any) {
    return await apiService.put(`/locations/${id}`, data);
  },

  async deleteLocation(id: string) {
    return await apiService.delete(`/locations/${id}`);
  },

  // Inventory
  async getInventoryOverview() {
    return await apiService.get('/inventory/overview');
  },

  async getInventoryItems(productId?: string, locationId?: string) {
    const params = new URLSearchParams();
    if (productId) params.append('productId', productId);
    if (locationId) params.append('locationId', locationId);
    return await apiService.get(`/inventory/items?${params.toString()}`);
  },

  async getInventoryByProduct(productId: string) {
    return await apiService.get(`/inventory/product/${productId}`);
  },

  async adjustStock(data: any) {
    return await apiService.post('/inventory/adjust', data);
  },

  async transferStock(data: any) {
    return await apiService.post('/inventory/transfer', data);
  },

  async getStockMovements(productId?: string, limit?: number) {
    const params = new URLSearchParams();
    if (productId) params.append('productId', productId);
    if (limit) params.append('limit', limit.toString());
    return await apiService.get(`/inventory/movements?${params.toString()}`);
  },

  async getLowStockProducts() {
    return await apiService.get('/inventory/low-stock');
  }
};