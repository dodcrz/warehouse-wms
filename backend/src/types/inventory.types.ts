export interface CreateLocationDTO {
  name: string;
  type: 'RECEIVING' | 'STORAGE' | 'PICKING' | 'PACKING' | 'SHIPPING' | 'QUARANTINE';
  aisle?: string;
  rack?: string;
  shelf?: string;
  bin?: string;
  capacity?: number;
}

export interface UpdateLocationDTO {
  name?: string;
  type?: 'RECEIVING' | 'STORAGE' | 'PICKING' | 'PACKING' | 'SHIPPING' | 'QUARANTINE';
  aisle?: string;
  rack?: string;
  shelf?: string;
  bin?: string;
  capacity?: number;
  isActive?: boolean;
}

export interface CreateInventoryItemDTO {
  productId: string;
  locationId: string;
  quantity: number;
  batchNumber?: string;
  serialNumber?: string;
  expiryDate?: Date;
}

export interface UpdateInventoryItemDTO {
  quantity?: number;
  batchNumber?: string;
  serialNumber?: string;
  expiryDate?: Date;
}

export interface AdjustStockDTO {
  productId: string;
  locationId: string;
  quantity: number;
  type: 'RECEIVE' | 'SHIP' | 'TRANSFER' | 'ADJUSTMENT' | 'RETURN' | 'DAMAGE' | 'LOST';
  notes?: string;
  batchNumber?: string;
}

export interface TransferStockDTO {
  productId: string;
  fromLocationId: string;
  toLocationId: string;
  quantity: number;
  notes?: string;
}