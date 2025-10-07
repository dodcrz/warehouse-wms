export interface Location {
  id: string;
  name: string;
  type: 'RECEIVING' | 'STORAGE' | 'PICKING' | 'PACKING' | 'SHIPPING' | 'QUARANTINE';
  aisle: string | null;
  rack: string | null;
  shelf: string | null;
  bin: string | null;
  capacity: number | null;
  currentLoad: number;
  isActive: boolean;
  totalItems?: number;
  utilizationRate?: number;
}

export interface InventoryItem {
  id: string;
  productId: string;
  locationId: string;
  quantity: number;
  batchNumber: string | null;
  serialNumber: string | null;
  expiryDate: string | null;
  product?: any;
  location?: Location;
}

export interface StockMovement {
  id: string;
  productId: string;
  type: string;
  quantity: number;
  fromLocationId: string | null;
  toLocationId: string | null;
  userId: string;
  notes: string | null;
  timestamp: string;
  product?: any;
  fromLocation?: Location;
  toLocation?: Location;
  user?: any;
}
