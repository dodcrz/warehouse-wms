import { Request, Response } from 'express';
import { LocationService } from '../services/location.service';
import { CreateLocationDTO, UpdateLocationDTO } from '../types/inventory.types';

export class LocationController {
  static async createLocation(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const data: CreateLocationDTO = req.body;

      if (!data.name || !data.type) {
        return res.status(400).json({ error: 'Name and type are required' });
      }

      const location = await LocationService.createLocation(data, req.user.userId);

      res.status(201).json({
        message: 'Location created successfully',
        data: location
      });
    } catch (error: any) {
      console.error('Create location error:', error);
      res.status(400).json({ error: error.message || 'Failed to create location' });
    }
  }

  static async getLocations(req: Request, res: Response) {
    try {
      const isActive = req.query.isActive === 'true' ? true : req.query.isActive === 'false' ? false : undefined;
      const locations = await LocationService.getLocations(isActive);

      res.status(200).json({ data: locations });
    } catch (error: any) {
      console.error('Get locations error:', error);
      res.status(400).json({ error: error.message || 'Failed to fetch locations' });
    }
  }

  static async getLocationById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const location = await LocationService.getLocationById(id);

      res.status(200).json({ data: location });
    } catch (error: any) {
      console.error('Get location error:', error);
      res.status(404).json({ error: error.message || 'Location not found' });
    }
  }

  static async updateLocation(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const { id } = req.params;
      const data: UpdateLocationDTO = req.body;

      const location = await LocationService.updateLocation(id, data, req.user.userId);

      res.status(200).json({
        message: 'Location updated successfully',
        data: location
      });
    } catch (error: any) {
      console.error('Update location error:', error);
      res.status(400).json({ error: error.message || 'Failed to update location' });
    }
  }

  static async deleteLocation(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const { id } = req.params;
      const result = await LocationService.deleteLocation(id, req.user.userId);

      res.status(200).json(result);
    } catch (error: any) {
      console.error('Delete location error:', error);
      res.status(400).json({ error: error.message || 'Failed to delete location' });
    }
  }
}