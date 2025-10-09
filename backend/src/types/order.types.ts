export interface CreateOrderDTO {
  orderNumber?: string; // Auto-generate if not provided
  type: 'INBOUND' | 'OUTBOUND' | 'TRANSFER' | 'RETURN';
  customerId?: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  shippingAddress?: string;
  notes?: string;
  items: OrderItemDTO[];
}

export interface OrderItemDTO {
  productId: string;
  quantity: number;
  unitPrice?: number;
}

export interface UpdateOrderDTO {
  status?: 'PENDING' | 'PROCESSING' | 'PICKED' | 'PACKED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED' | 'ON_HOLD';
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  shippingAddress?: string;
  notes?: string;
}

export interface OrderQueryDTO {
  page?: number;
  limit?: number;
  search?: string;
  type?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface ProcessOrderDTO {
  orderId: string;
  action: 'PICK' | 'PACK' | 'SHIP' | 'DELIVER' | 'CANCEL';
  locationId?: string; // For picking
  trackingNumber?: string; // For shipping
  notes?: string;
}