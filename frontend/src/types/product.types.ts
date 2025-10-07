export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string | null;
  category: string;
  barcode: string | null;
  unitPrice: number;
  costPrice: number;
  reorderPoint: number;
  reorderQuantity: number;
  imageUrl: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  totalStock?: number;
}

export interface CreateProductForm {
  sku: string;
  name: string;
  description: string;
  category: string;
  barcode: string;
  unitPrice: string;
  costPrice: string;
  reorderPoint: string;
  reorderQuantity: string;
}