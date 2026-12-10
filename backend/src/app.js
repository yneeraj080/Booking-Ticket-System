import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import { prisma as defaultPrisma } from './lib/prisma.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { createAuthRouter } from './modules/auth/auth.routes.js';
import { createAuthService } from './modules/auth/auth.service.js';

/**
 * Builds the Express application.
 * Dependencies are injected so tests can supply their own (e.g. a client bound to the test DB).
 */
export function createApp({ prisma = defaultPrisma } = {}) {
  const app = express();

  app.use(cors({ origin: config.corsOrigin }));
  app.use(express.json());

  app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

  const authService = createAuthService({ prisma });
  app.use('/api/auth', createAuthRouter({ authService }));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
