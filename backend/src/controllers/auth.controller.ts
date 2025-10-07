import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { RegisterDTO, LoginDTO } from '../types/auth.types';

export class AuthController {
  // POST /api/auth/register
  static async register(req: Request, res: Response) {
    try {
      const data: RegisterDTO = req.body;

      // Validation
      if (!data.email || !data.password || !data.name) {
        return res.status(400).json({ 
          error: 'Email, password, and name are required' 
        });
      }

      if (data.password.length < 6) {
        return res.status(400).json({ 
          error: 'Password must be at least 6 characters long' 
        });
      }

      const result = await AuthService.register(data);

      res.status(201).json({
        message: 'User registered successfully',
        data: result
      });
    } catch (error: any) {
      console.error('Register error:', error);
      res.status(400).json({ 
        error: error.message || 'Registration failed' 
      });
    }
  }

  // POST /api/auth/login
  static async login(req: Request, res: Response) {
    try {
      const data: LoginDTO = req.body;

      // Validation
      if (!data.email || !data.password) {
        return res.status(400).json({ 
          error: 'Email and password are required' 
        });
      }

      const result = await AuthService.login(data);

      res.status(200).json({
        message: 'Login successful',
        data: result
      });
    } catch (error: any) {
      console.error('Login error:', error);
      res.status(401).json({ 
        error: error.message || 'Login failed' 
      });
    }
  }

  // GET /api/auth/profile
  static async getProfile(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const user = await AuthService.getProfile(req.user.userId);

      res.status(200).json({
        data: user
      });
    } catch (error: any) {
      console.error('Get profile error:', error);
      res.status(400).json({ 
        error: error.message || 'Failed to get profile' 
      });
    }
  }

  // PUT /api/auth/profile
  static async updateProfile(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const { name } = req.body;

      const user = await AuthService.updateProfile(req.user.userId, { name });

      res.status(200).json({
        message: 'Profile updated successfully',
        data: user
      });
    } catch (error: any) {
      console.error('Update profile error:', error);
      res.status(400).json({ 
        error: error.message || 'Failed to update profile' 
      });
    }
  }

  // POST /api/auth/change-password
  static async changePassword(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const { currentPassword, newPassword } = req.body;

      if (!currentPassword || !newPassword) {
        return res.status(400).json({ 
          error: 'Current password and new password are required' 
        });
      }

      if (newPassword.length < 6) {
        return res.status(400).json({ 
          error: 'New password must be at least 6 characters long' 
        });
      }

      const result = await AuthService.changePassword(
        req.user.userId,
        currentPassword,
        newPassword
      );

      res.status(200).json(result);
    } catch (error: any) {
      console.error('Change password error:', error);
      res.status(400).json({ 
        error: error.message || 'Failed to change password' 
      });
    }
  }
}