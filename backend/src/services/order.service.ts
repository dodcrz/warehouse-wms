import { OrderStatus, PrismaClient } from '@prisma/client';
import { CreateOrderDTO, UpdateOrderDTO, OrderQueryDTO, ProcessOrderDTO } from '../types/order.types';

const prisma = new PrismaClient();

export class OrderService {
  // Generate unique order number
  static async generateOrderNumber(type: string): Promise<string> {
    const prefix = type === 'INBOUND' ? 'IN' : type === 'OUTBOUND' ? 'OUT' : 'TRF';
    const timestamp = Date.now().toString().slice(-8);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `${prefix}-${timestamp}-${random}`;
  }

  // Create new order
  static async createOrder(data: CreateOrderDTO, userId: string) {
    // Generate order number if not provided
    const orderNumber = data.orderNumber || await this.generateOrderNumber(data.type);

    // Check if order number already exists
    const existingOrder = await prisma.order.findUnique({
      where: { orderNumber }
    });

    if (existingOrder) {
      throw new Error('Order number already exists');
    }

    // Validate products and calculate totals
    let totalAmount = 0;
    const orderItems = [];

    for (const item of data.items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId }
      });

      if (!product) {
        throw new Error(`Product with ID ${item.productId} not found`);
      }

      if (!product.isActive) {
        throw new Error(`Product ${product.name} is not active`);
      }

      const unitPrice = item.unitPrice || Number(product.unitPrice);
      const totalPrice = unitPrice * item.quantity;
      totalAmount += totalPrice;

      orderItems.push({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice,
        totalPrice
      });
    }

    // Create order with items
    const order = await prisma.order.create({
      data: {
        orderNumber,
        type: data.type,
        status: 'PENDING',
        customerId: data.customerId,
        customerName: data.customerName,
        customerEmail: data.customerEmail,
        customerPhone: data.customerPhone,
        shippingAddress: data.shippingAddress,
        totalAmount,
        notes: data.notes,
        userId,
        orderItems: {
          create: orderItems
        }
      },
      include: {
        orderItems: {
          include: {
            product: true
          }
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    // Log activity
    await prisma.activityLog.create({
      data: {
        userId,
        action: 'ORDER_CREATED',
        entityType: 'ORDER',
        entityId: order.id,
        description: `Order ${order.orderNumber} created (${order.type})`
      }
    });

    return order;
  }

  // Get all orders with filters and pagination
  static async getOrders(query: OrderQueryDTO) {
    const {
      page = 1,
      limit = 10,
      search = '',
      type,
      status,
      startDate,
      endDate,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = query;

    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {};

    if (search) {
      where.OR = [
        { orderNumber: { contains: search, mode: 'insensitive' } },
        { customerName: { contains: search, mode: 'insensitive' } },
        { customerEmail: { contains: search, mode: 'insensitive' } }
      ];
    }

    if (type) {
      where.type = type;
    }

    if (status) {
      where.status = status;
    }

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) {
        where.createdAt.gte = new Date(startDate);
      }
      if (endDate) {
        where.createdAt.lte = new Date(endDate);
      }
    }

    // Get orders and total count
    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          orderItems: {
            include: {
              product: true
            }
          },
          user: {
            select: {
              id: true,
              name: true,
              email: true
            }
          },
          _count: {
            select: {
              orderItems: true
            }
          }
        }
      }),
      prisma.order.count({ where })
    ]);

    return {
      orders,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  // Get single order by ID
  static async getOrderById(id: string) {
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        orderItems: {
          include: {
            product: true
          }
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    if (!order) {
      throw new Error('Order not found');
    }

    return order;
  }

  // Update order
  static async updateOrder(id: string, data: UpdateOrderDTO, userId: string) {
    const order = await prisma.order.findUnique({
      where: { id }
    });

    if (!order) {
      throw new Error('Order not found');
    }

    // Cannot update completed or cancelled orders
    if (['DELIVERED', 'CANCELLED'].includes(order.status)) {
      throw new Error(`Cannot update order with status: ${order.status}`);
    }

    const updatedOrder = await prisma.order.update({
      where: { id },
      data,
      include: {
        orderItems: {
          include: {
            product: true
          }
        }
      }
    });

    // Log activity
    await prisma.activityLog.create({
      data: {
        userId,
        action: 'ORDER_UPDATED',
        entityType: 'ORDER',
        entityId: id,
        description: `Order ${order.orderNumber} updated`
      }
    });

    return updatedOrder;
  }

  // Process order (pick, pack, ship, deliver, cancel)
  static async processOrder(data: ProcessOrderDTO, userId: string) {
    const order = await prisma.order.findUnique({
      where: { id: data.orderId },
      include: {
        orderItems: {
          include: {
            product: true
          }
        }
      }
    });

    if (!order) {
      throw new Error('Order not found');
    }

    let newStatus: OrderStatus;
    let completedAt: Date | undefined;

    switch (data.action) {
      case 'PICK':
        if (order.status !== 'PENDING' && order.status !== 'PROCESSING') {
          throw new Error('Order must be in PENDING or PROCESSING status to pick');
        }
        newStatus = 'PICKED';

        // For outbound orders, reduce inventory
        if (order.type === 'OUTBOUND' && data.locationId) {
          for (const item of order.orderItems) {
            await this.reduceInventory(item.productId, data.locationId, item.quantity, userId, order.id);
          }
        }
        break;

      case 'PACK':
        if (order.status !== 'PICKED') {
          throw new Error('Order must be PICKED before packing');
        }
        newStatus = 'PACKED';
        break;

      case 'SHIP':
        if (order.status !== 'PACKED') {
          throw new Error('Order must be PACKED before shipping');
        }
        newStatus = 'SHIPPED';
        break;

      case 'DELIVER':
        if (order.status !== 'SHIPPED') {
          throw new Error('Order must be SHIPPED before delivering');
        }
        newStatus = 'DELIVERED';
        completedAt = new Date();
        break;

      case 'CANCEL':
        if (['DELIVERED', 'CANCELLED'].includes(order.status)) {
          throw new Error('Cannot cancel delivered or already cancelled order');
        }
        newStatus = 'CANCELLED';
        completedAt = new Date();
        break;

      default:
        throw new Error('Invalid action');
    }

    // Update order status
    const updatedOrder = await prisma.order.update({
      where: { id: data.orderId },
      data: {
        status: newStatus,
        completedAt,
        notes: data.notes ? `${order.notes || ''}\n${data.notes}` : order.notes
      },
      include: {
        orderItems: {
          include: {
            product: true
          }
        }
      }
    });

    // Log activity
    await prisma.activityLog.create({
      data: {
        userId,
        action: `ORDER_${data.action}`,
        entityType: 'ORDER',
        entityId: data.orderId,
        description: `Order ${order.orderNumber} - ${data.action}: ${newStatus}`
      }
    });

    return updatedOrder;
  }

  // Reduce inventory for outbound orders
  private static async reduceInventory(
    productId: string,
    locationId: string,
    quantity: number,
    userId: string,
    orderId: string
  ) {
    const inventoryItem = await prisma.inventoryItem.findFirst({
      where: {
        productId,
        locationId
      }
    });

    if (!inventoryItem || inventoryItem.quantity < quantity) {
      const product = await prisma.product.findUnique({ where: { id: productId } });
      throw new Error(`Insufficient stock for product: ${product?.name}`);
    }

    // Update inventory
    await prisma.inventoryItem.update({
      where: { id: inventoryItem.id },
      data: {
        quantity: inventoryItem.quantity - quantity
      }
    });

    // Create stock movement
    await prisma.stockMovement.create({
      data: {
        productId,
        type: 'SHIP',
        quantity: -quantity,
        fromLocationId: locationId,
        referenceType: 'ORDER',
        referenceId: orderId,
        userId,
        notes: `Picked for order`
      }
    });
  }

  // Delete order (only pending orders)
  static async deleteOrder(id: string, userId: string) {
    const order = await prisma.order.findUnique({
      where: { id }
    });

    if (!order) {
      throw new Error('Order not found');
    }

    if (order.status !== 'PENDING') {
      throw new Error('Can only delete PENDING orders');
    }

    await prisma.order.delete({
      where: { id }
    });

    // Log activity
    await prisma.activityLog.create({
      data: {
        userId,
        action: 'ORDER_DELETED',
        entityType: 'ORDER',
        entityId: id,
        description: `Order ${order.orderNumber} deleted`
      }
    });

    return { message: 'Order deleted successfully' };
  }

  // Get order statistics
  static async getOrderStats() {
    const [totalOrders, pendingOrders, processingOrders, completedOrders] = await Promise.all([
      prisma.order.count(),
      prisma.order.count({ where: { status: 'PENDING' } }),
      prisma.order.count({ where: { status: { in: ['PROCESSING', 'PICKED', 'PACKED'] } } }),
      prisma.order.count({ where: { status: 'DELIVERED' } })
    ]);

    const totalRevenue = await prisma.order.aggregate({
      where: { status: 'DELIVERED' },
      _sum: { totalAmount: true }
    });

    return {
      totalOrders,
      pendingOrders,
      processingOrders,
      completedOrders,
      totalRevenue: Number(totalRevenue._sum.totalAmount || 0)
    };
  }
}
