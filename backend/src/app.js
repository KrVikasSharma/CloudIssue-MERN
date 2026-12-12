import cors from 'cors';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import { errorHandler } from './middleware/error.middleware.js';
import { notFoundHandler } from './middleware/notFound.middleware.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import healthRoutes from './routes/health.routes.js';
import issueRoutes from './routes/issue.routes.js';

export function createApp({
  frontendOrigin = 'http://localhost:5173',
} = {}) {
  const app = express();

  app.use(helmet());
  app.use(
  cors({
    origin: (origin, callback) => {
      callback(null, origin === frontendOrigin);
    },
  }),
);
  app.use(express.json({ limit: '10kb' }));
  app.use(
    '/api',
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 100,
      standardHeaders: true,
      legacyHeaders: false,
      handler: (_req, res) =>
        res.status(429).json({ error: { message: 'Too many requests' } }),
    }),
  );
  app.use('/api/health', healthRoutes);
  app.use('/api/issues', issueRoutes);
  app.use('/api/dashboard', dashboardRoutes);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export default createApp();
