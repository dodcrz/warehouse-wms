import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';

// Import all routes
import authRoutes from './routes/auth.routes';
import productRoutes from './routes/product.routes';
import locationRoutes from './routes/location.routes';
import inventoryRoutes from './routes/inventory.routes';
import orderRoutes from './routes/order.routes';

// Load environment variables
dotenv.config();

// Initialize Express app
const app: Express = express();
const PORT = process.env.PORT || 5000;

// Initialize Prisma Client
export const prisma = new PrismaClient({
  log: ['error', 'warn'], // Log only errors and warnings
});

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware (optional, for debugging)
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.json({ 
    status: 'OK', 
    message: 'Warehouse Management System API is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// API Routes
app.use('/api/auth', authRoutes);           // Authentication routes
app.use('/api/products', productRoutes);     // Product management routes
app.use('/api/locations', locationRoutes);   // Location management routes
app.use('/api/inventory', inventoryRoutes);  // Inventory tracking routes
app.use('/api/orders', orderRoutes); //Order Management Routes

// API root endpoint
app.get('/api', (req: Request, res: Response) => {
  res.json({ 
    message: 'Welcome to Warehouse Management System API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      products: '/api/products',
      locations: '/api/locations',
      inventory: '/api/inventory'
    }
  });
});

// 404 handler - Route not found
app.use((req: Request, res: Response) => {
  res.status(404).json({ 
    error: 'Route not found',
    path: req.path,
    method: req.method
  });
});

// Global error handling middleware
app.use((err: any, req: Request, res: Response, next: any) => {
  console.error('Error:', err.stack);
  
  // Handle Prisma errors
  if (err.code === 'P2002') {
    return res.status(400).json({ 
      error: 'Unique constraint violation',
      message: 'A record with this value already exists'
    });
  }
  
  if (err.code === 'P2025') {
    return res.status(404).json({ 
      error: 'Record not found',
      message: 'The requested record does not exist'
    });
  }
  
  // Handle validation errors
  if (err.name === 'ValidationError') {
    return res.status(400).json({ 
      error: 'Validation error',
      message: err.message
    });
  }
  
  // Default error response
  res.status(err.status || 500).json({ 
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
});

// Start server
const server = app.listen(PORT, () => {
  console.log('');
  console.log('='.repeat(50));
  console.log('🚀 Warehouse Management System API');
  console.log('='.repeat(50));
  console.log(`📍 Server running on: http://localhost:${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔗 Health check: http://localhost:${PORT}/health`);
  console.log('');
  console.log('📋 Available Routes:');
  console.log(`   • Auth:      /api/auth`);
  console.log(`   • Products:  /api/products`);
  console.log(`   • Locations: /api/locations`);
  console.log(`   • Inventory: /api/inventory`);
  console.log('='.repeat(50));
  console.log('');
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down gracefully...');
  
  // Close server
  server.close(() => {
    console.log('✅ Server closed');
  });
  
  // Disconnect Prisma
  await prisma.$disconnect();
  console.log('✅ Database disconnected');
  
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n🛑 SIGTERM received, shutting down gracefully...');
  
  server.close(() => {
    console.log('✅ Server closed');
  });
  
  await prisma.$disconnect();
  console.log('✅ Database disconnected');
  
  process.exit(0);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  process.exit(1);
});

export default app;