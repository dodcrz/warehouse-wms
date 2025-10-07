import { PrismaClient } from '@prisma/client';
import { 
  CreateInventoryItemDTO, 
  UpdateInventoryItemDTO, 
  AdjustStockDTO,
  TransferStockDTO 
} from '../types/inventory.types';

const prisma = new PrismaClient();

export class InventoryService {
  // Get inventory overview
  static async getInventoryOverview() {
    const [totalProducts, totalLocations, inventoryItems] = await Promise.all([
      prisma.product.count({ where: { isActive: true } }),
      prisma.location.count({ where: { isActive: true } }),
      prisma.inventoryItem.findMany({
        include: {
          product: true,
          location: true
        }
      })
    ]);

    const totalStock = inventoryItems.reduce((sum, item) => sum + item.quantity, 0);
    const totalValue = inventoryItems.reduce((sum, item) => {
      return sum + (item.quantity * Number(item.product.unitPrice));
    }, 0);

    return {
      totalProducts,
      totalLocations,
      totalStock,
      totalValue: Math.round(totalValue * 100) / 100
    };
  }

  // Get all inventory items
  static async getInventoryItems(productId?: string, locationId?: string) {
    const where: any = {};

    if (productId) where.productId = productId;
    if (locationId) where.locationId = locationId;

    const items = await prisma.inventoryItem.findMany({
      where,
      include: {
        product: true,
        location: true
      },
      orderBy: { createdAt: 'desc' }
    });

    return items;
  }

  // Get inventory by product
  static async getInventoryByProduct(productId: string) {
    const product = await prisma.product.findUnique({
      where: { id: productId }
    });

    if (!product) {
      throw new Error('Product not found');
    }

    const inventoryItems = await prisma.inventoryItem.findMany({
      where: { productId },
      include: {
        location: true
      }
    });

    const totalStock = inventoryItems.reduce((sum, item) => sum + item.quantity, 0);
    const totalValue = totalStock * Number(product.unitPrice);

    return {
      product,
      inventoryItems,
      totalStock,
      totalValue: Math.round(totalValue * 100) / 100,
      isLowStock: totalStock <= product.reorderPoint
    };
  }

  // Adjust stock (add, remove, adjust)
  static async adjustStock(data: AdjustStockDTO, userId: string) {
    const product = await prisma.product.findUnique({
      where: { id: data.productId }
    });

    if (!product) {
      throw new Error('Product not found');
    }

    const location = await prisma.location.findUnique({
      where: { id: data.locationId }
    });

    if (!location) {
      throw new Error('Location not found');
    }

    // Find or create inventory item
    let inventoryItem = await prisma.inventoryItem.findFirst({
      where: {
        productId: data.productId,
        locationId: data.locationId,
        batchNumber: data.batchNumber || null
      }
    });

    if (inventoryItem) {
      // Update existing item
      const newQuantity = inventoryItem.quantity + data.quantity;

      if (newQuantity < 0) {
        throw new Error('Insufficient stock in this location');
      }

      inventoryItem = await prisma.inventoryItem.update({
        where: { id: inventoryItem.id },
        data: { quantity: newQuantity }
      });
    } else {
      // Create new item (only for positive quantities)
      if (data.quantity <= 0) {
        throw new Error('Cannot create inventory item with zero or negative quantity');
      }

      inventoryItem = await prisma.inventoryItem.create({
        data: {
          productId: data.productId,
          locationId: data.locationId,
          quantity: data.quantity,
          batchNumber: data.batchNumber
        }
      });
    }

    // Create stock movement record
    await prisma.stockMovement.create({
      data: {
        productId: data.productId,
        type: data.type,
        quantity: data.quantity,
        toLocationId: data.type === 'RECEIVE' ? data.locationId : undefined,
        fromLocationId: ['SHIP', 'DAMAGE', 'LOST'].includes(data.type) ? data.locationId : undefined,
        userId,
        notes: data.notes
      }
    });

    // Log activity
    await prisma.activityLog.create({
      data: {
        userId,
        action: 'STOCK_ADJUSTED',
        entityType: 'INVENTORY',
        entityId: inventoryItem.id,
        description: `Stock adjusted: ${data.type} ${Math.abs(data.quantity)} units of ${product.name} at ${location.name}`
      }
    });

    return inventoryItem;
  }

  // Transfer stock between locations
  static async transferStock(data: TransferStockDTO, userId: string) {
    if (data.fromLocationId === data.toLocationId) {
      throw new Error('Source and destination locations must be different');
    }

    if (data.quantity <= 0) {
      throw new Error('Transfer quantity must be positive');
    }

    const [product, fromLocation, toLocation] = await Promise.all([
      prisma.product.findUnique({ where: { id: data.productId } }),
      prisma.location.findUnique({ where: { id: data.fromLocationId } }),
      prisma.location.findUnique({ where: { id: data.toLocationId } })
    ]);

    if (!product) throw new Error('Product not found');
    if (!fromLocation) throw new Error('Source location not found');
    if (!toLocation) throw new Error('Destination location not found');

    // Check if enough stock in source location
    const sourceItem = await prisma.inventoryItem.findFirst({
      where: {
        productId: data.productId,
        locationId: data.fromLocationId
      }
    });

    if (!sourceItem || sourceItem.quantity < data.quantity) {
      throw new Error('Insufficient stock in source location');
    }

    // Decrease from source
    await prisma.inventoryItem.update({
      where: { id: sourceItem.id },
      data: { quantity: sourceItem.quantity - data.quantity }
    });

    // Increase in destination
    const destItem = await prisma.inventoryItem.findFirst({
      where: {
        productId: data.productId,
        locationId: data.toLocationId
      }
    });

    if (destItem) {
      await prisma.inventoryItem.update({
        where: { id: destItem.id },
        data: { quantity: destItem.quantity + data.quantity }
      });
    } else {
      await prisma.inventoryItem.create({
        data: {
          productId: data.productId,
          locationId: data.toLocationId,
          quantity: data.quantity
        }
      });
    }

    // Create stock movement record
    await prisma.stockMovement.create({
      data: {
        productId: data.productId,
        type: 'TRANSFER',
        quantity: data.quantity,
        fromLocationId: data.fromLocationId,
        toLocationId: data.toLocationId,
        userId,
        notes: data.notes
      }
    });

    // Log activity
    await prisma.activityLog.create({
      data: {
        userId,
        action: 'STOCK_TRANSFERRED',
        entityType: 'INVENTORY',
        entityId: sourceItem.id,
        description: `Transferred ${data.quantity} units of ${product.name} from ${fromLocation.name} to ${toLocation.name}`
      }
    });

    return { message: 'Stock transferred successfully' };
  }

  // Get stock movements
  static async getStockMovements(productId?: string, limit: number = 50) {
    const where = productId ? { productId } : {};

    const movements = await prisma.stockMovement.findMany({
      where,
      include: {
        product: true,
        fromLocation: true,
        toLocation: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      },
      orderBy: { timestamp: 'desc' },
      take: limit
    });

    return movements;
  }

  // Get low stock products
  static async getLowStockProducts() {
    const products = await prisma.product.findMany({
      where: { isActive: true },
      include: {
        inventoryItems: true
      }
    });

    const lowStockProducts = products
      .map(product => {
        const totalStock = product.inventoryItems.reduce((sum, item) => sum + item.quantity, 0);
        return {
          ...product,
          totalStock,
          inventoryItems: product.inventoryItems
        };
      })
      .filter(product => product.totalStock <= product.reorderPoint)
      .sort((a, b) => a.totalStock - b.totalStock);

    return lowStockProducts;
  }
}