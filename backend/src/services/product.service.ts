import { PrismaClient, Product } from '@prisma/client';
import { CreateProductDTO, UpdateProductDTO, ProductQueryDTO } from '../types/product.type';

const prisma = new PrismaClient();

export class ProductService {
  // Create new product
  static async createProduct(data: CreateProductDTO, userId: string): Promise<Product> {
    // Check if SKU already exists
    const existingSKU = await prisma.product.findUnique({
      where: { sku: data.sku }
    });

    if (existingSKU) {
      throw new Error('Product with this SKU already exists');
    }

    // Check if barcode already exists (if provided)
    if (data.barcode) {
      const existingBarcode = await prisma.product.findUnique({
        where: { barcode: data.barcode }
      });

      if (existingBarcode) {
        throw new Error('Product with this barcode already exists');
      }
    }

    // Create product
    const product = await prisma.product.create({
      data: {
        sku: data.sku,
        name: data.name,
        description: data.description,
        category: data.category,
        barcode: data.barcode,
        unitPrice: data.unitPrice,
        costPrice: data.costPrice,
        reorderPoint: data.reorderPoint || 10,
        reorderQuantity: data.reorderQuantity || 50,
        imageUrl: data.imageUrl,
      }
    });

    // Log activity
    await prisma.activityLog.create({
      data: {
        userId,
        action: 'PRODUCT_CREATED',
        entityType: 'PRODUCT',
        entityId: product.id,
        description: `Product ${product.name} (${product.sku}) created`
      }
    });

    return product;
  }

  // Get all products with pagination and filters
  static async getProducts(query: ProductQueryDTO) {
    const {
      page = 1,
      limit = 10,
      search = '',
      category,
      isActive,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = query;

    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { sku: { contains: search, mode: 'insensitive' } },
        { barcode: { contains: search, mode: 'insensitive' } }
      ];
    }

    if (category) {
      where.category = category;
    }

    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    // Get products and total count
    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          _count: {
            select: {
              inventoryItems: true
            }
          }
        }
      }),
      prisma.product.count({ where })
    ]);

    return {
      products,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  // Get single product by ID
  static async getProductById(id: string) {
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        inventoryItems: {
          include: {
            location: true
          }
        },
        _count: {
          select: {
            orderItems: true,
            stockMovements: true
          }
        }
      }
    });

    if (!product) {
      throw new Error('Product not found');
    }

    // Calculate total stock
    const totalStock = product.inventoryItems.reduce((sum, item) => sum + item.quantity, 0);

    return {
      ...product,
      totalStock
    };
  }

  // Update product
  static async updateProduct(id: string, data: UpdateProductDTO, userId: string) {
    // Check if product exists
    const existingProduct = await prisma.product.findUnique({
      where: { id }
    });

    if (!existingProduct) {
      throw new Error('Product not found');
    }

    // Check SKU uniqueness if updating SKU
    if (data.sku && data.sku !== existingProduct.sku) {
      const skuExists = await prisma.product.findUnique({
        where: { sku: data.sku }
      });

      if (skuExists) {
        throw new Error('Product with this SKU already exists');
      }
    }

    // Check barcode uniqueness if updating barcode
    if (data.barcode && data.barcode !== existingProduct.barcode) {
      const barcodeExists = await prisma.product.findUnique({
        where: { barcode: data.barcode }
      });

      if (barcodeExists) {
        throw new Error('Product with this barcode already exists');
      }
    }

    // Update product
    const product = await prisma.product.update({
      where: { id },
      data
    });

    // Log activity
    await prisma.activityLog.create({
      data: {
        userId,
        action: 'PRODUCT_UPDATED',
        entityType: 'PRODUCT',
        entityId: product.id,
        description: `Product ${product.name} (${product.sku}) updated`
      }
    });

    return product;
  }

  // Delete product (soft delete)
  static async deleteProduct(id: string, userId: string) {
    const product = await prisma.product.findUnique({
      where: { id }
    });

    if (!product) {
      throw new Error('Product not found');
    }

    // Soft delete - set isActive to false
    await prisma.product.update({
      where: { id },
      data: { isActive: false }
    });

    // Log activity
    await prisma.activityLog.create({
      data: {
        userId,
        action: 'PRODUCT_DELETED',
        entityType: 'PRODUCT',
        entityId: id,
        description: `Product ${product.name} (${product.sku}) deleted`
      }
    });

    return { message: 'Product deleted successfully' };
  }

  // Get product categories
  static async getCategories() {
    const categories = await prisma.product.findMany({
      where: { isActive: true },
      select: { category: true },
      distinct: ['category']
    });

    return categories.map(c => c.category).filter(Boolean).sort();
  }

  // Get low stock products
  static async getLowStockProducts() {
    const products = await prisma.product.findMany({
      where: { isActive: true },
      include: {
        inventoryItems: true
      }
    });

    const lowStockProducts = products.filter(product => {
      const totalStock = product.inventoryItems.reduce((sum, item) => sum + item.quantity, 0);
      return totalStock <= product.reorderPoint;
    }).map(product => ({
      ...product,
      totalStock: product.inventoryItems.reduce((sum, item) => sum + item.quantity, 0)
    }));

    return lowStockProducts;
  }
}
