import { apiService } from './api.service';

export const orderService = {
  async getOrders(params?: {
    page?: number;
    limit?: number;
    search?: string;
    type?: string;
    status?: string;
    startDate?: string;
    endDate?: string;
  }) {
    const query = params ? '?' + new URLSearchParams(params as any).toString() : '';
    return await apiService.get(`/orders${query}`);
  },

  async getOrder(id: string) {
    return await apiService.get(`/orders/${id}`);
  },

  async getOrderStats() {
    return await apiService.get('/orders/stats');
  },

  async createOrder(data: any) {
    return await apiService.post('/orders', data);
  },

  async updateOrder(id: string, data: any) {
    return await apiService.put(`/orders/${id}`, data);
  },

  async processOrder(data: {
    orderId: string;
    action: 'PICK' | 'PACK' | 'SHIP' | 'DELIVER' | 'CANCEL';
    locationId?: string;
    trackingNumber?: string;
    notes?: string;
  }) {
    return await apiService.post('/orders/process', data);
  },

  async deleteOrder(id: string) {
    return await apiService.delete(`/orders/${id}`);
  }
};
