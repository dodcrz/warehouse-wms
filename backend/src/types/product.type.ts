export interface CreateProductDTO {
  sku: string;
  name: string;
  description?: string;
  category: string;
  barcode?: string;
  unitPrice: number;
  costPrice: number;
  reorderPoint?: number;
  reorderQuantity?: number;
  imageUrl?: string;
}

export interface UpdateProductDTO {
  sku?: string;
  name?: string;
  description?: string;
  category?: string;
  barcode?: string;
  unitPrice?: number;
  costPrice?: number;
  reorderPoint?: number;
  reorderQuantity?: number;
  imageUrl?: string;
  isActive?: boolean;
}

export interface ProductQueryDTO {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  isActive?: boolean;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}