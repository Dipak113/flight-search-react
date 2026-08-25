import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { connectDB } from './server/config/db';
import { seedDatabase } from './server/seed';

import airportRoutes from './server/routes/airportRoutes';
import searchRoutes from './server/routes/searchRoutes';
import flightRoutes from './server/routes/flightRoutes';
import statsRoutes from './server/routes/statsRoutes';

dotenv.config();

const PORT = 3000;

async function startServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // 1. Connect to MongoDB
  try {
    await connectDB();
    // Auto-seed initial data if empty
    await seedDatabase(false);
  } catch (err: any) {
    console.error('Failed to initialize MongoDB:', err.message);
  }

  // 2. Health & Status
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      service: 'Flight Search API',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
    });
  });

  // Manual Re-seed API endpoint for quick demo reset
  app.post('/api/seed', async (_req: Request, res: Response) => {
    try {
      await seedDatabase(true);
      res.json({
        success: true,
        message: 'Database reset and re-seeded with pristine flight data!',
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  // 3. API Routes
  app.use('/api/airports', airportRoutes);
  app.use('/api/searches', searchRoutes);
  app.use('/api/flights', flightRoutes);
  app.use('/api/stats', statsRoutes);

  // 4. Centralized Error Handling Middleware
  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    console.error('API Error:', err);
    const statusCode = err.status || err.statusCode || 500;
    res.status(statusCode).json({
      success: false,
      message: err.message || 'Internal Server Error',
      ...(process.env.NODE_ENV === 'development' ? { stack: err.stack } : {}),
    });
  });

  // 5. Frontend / Vite Middleware
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`✈️ Flight Search Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
