import { Router } from 'express';
import { LocationController } from '../controllers/location.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

// All location routes require authentication
router.use(authenticateToken);

// POST - Create new location
router.post('/', LocationController.createLocation);

// GET - Get all locations
router.get('/', LocationController.getLocations);

// GET - Get single location by ID
router.get('/:id', LocationController.getLocationById);

// PUT - Update location
router.put('/:id', LocationController.updateLocation);

// DELETE - Delete location (soft delete)
router.delete('/:id', LocationController.deleteLocation);

export default router;