import { PrismaClient } from '@prisma/client';
import { CreateLocationDTO, UpdateLocationDTO } from '../types/inventory.types';

const prisma = new PrismaClient();

export class LocationService {
  // Create location
  static async createLocation(data: CreateLocationDTO, userId: string) {
    const existingLocation = await prisma.location.findUnique({
      where: { name: data.name }
    });

    if (existingLocation) {
      throw new Error('Location with this name already exists');
    }

    const location = await prisma.location.create({
      data: {
        name: data.name,
        type: data.type,
        aisle: data.aisle,
        rack: data.rack,
        shelf: data.shelf,
        bin: data.bin,
        capacity: data.capacity,
      }
    });

    await prisma.activityLog.create({
      data: {
        userId,
        action: 'LOCATION_CREATED',
        entityType: 'LOCATION',
        entityId: location.id,
        description: `Location ${location.name} created`
      }
    });

    return location;
  }

  // Get all locations
  static async getLocations(isActive?: boolean) {
    const where = isActive !== undefined ? { isActive } : {};

    const locations = await prisma.location.findMany({
      where,
      include: {
        inventoryItems: {
          include: {
            product: true
          }
        },
        _count: {
          select: {
            inventoryItems: true
          }
        }
      },
      orderBy: { name: 'asc' }
    });

    return locations.map(location => {
      const totalItems = location.inventoryItems.reduce((sum, item) => sum + item.quantity, 0);
      const utilizationRate = location.capacity 
        ? (totalItems / location.capacity) * 100 
        : 0;

      return {
        ...location,
        totalItems,
        utilizationRate: Math.round(utilizationRate * 100) / 100
      };
    });
  }

  // Get single location
  static async getLocationById(id: string) {
    const location = await prisma.location.findUnique({
      where: { id },
      include: {
        inventoryItems: {
          include: {
            product: true
          }
        }
      }
    });

    if (!location) {
      throw new Error('Location not found');
    }

    const totalItems = location.inventoryItems.reduce((sum, item) => sum + item.quantity, 0);
    const utilizationRate = location.capacity 
      ? (totalItems / location.capacity) * 100 
      : 0;

    return {
      ...location,
      totalItems,
      utilizationRate: Math.round(utilizationRate * 100) / 100
    };
  }

  // Update location
  static async updateLocation(id: string, data: UpdateLocationDTO, userId: string) {
    const location = await prisma.location.findUnique({
      where: { id }
    });

    if (!location) {
      throw new Error('Location not found');
    }

    if (data.name && data.name !== location.name) {
      const nameExists = await prisma.location.findUnique({
        where: { name: data.name }
      });

      if (nameExists) {
        throw new Error('Location with this name already exists');
      }
    }

    const updatedLocation = await prisma.location.update({
      where: { id },
      data
    });

    await prisma.activityLog.create({
      data: {
        userId,
        action: 'LOCATION_UPDATED',
        entityType: 'LOCATION',
        entityId: id,
        description: `Location ${updatedLocation.name} updated`
      }
    });

    return updatedLocation;
  }

  // Delete location
  static async deleteLocation(id: string, userId: string) {
    const location = await prisma.location.findUnique({
      where: { id },
      include: {
        inventoryItems: true
      }
    });

    if (!location) {
      throw new Error('Location not found');
    }

    if (location.inventoryItems.length > 0) {
      throw new Error('Cannot delete location with existing inventory items');
    }

    await prisma.location.update({
      where: { id },
      data: { isActive: false }
    });

    await prisma.activityLog.create({
      data: {
        userId,
        action: 'LOCATION_DELETED',
        entityType: 'LOCATION',
        entityId: id,
        description: `Location ${location.name} deleted`
      }
    });

    return { message: 'Location deleted successfully' };
  }
}
