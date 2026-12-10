import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import { prisma as defaultPrisma } from './lib/prisma.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

/**
 * Builds the Express application.
 * Dependencies are injected so tests can supply their own (e.g. a client bound to the test DB).
 */
// eslint-disable-next-line no-unused-vars -- prisma is wired into feature routers as they are added
export function createApp({ prisma = defaultPrisma } = {}) {
  const app = express();

  app.use(cors({ origin: config.corsOrigin }));
  app.use(express.json());

  app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
