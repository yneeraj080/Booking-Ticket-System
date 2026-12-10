import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import { prisma as defaultPrisma } from './lib/prisma.js';
import { createAuthenticate } from './middleware/auth.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { createAuthRouter } from './modules/auth/auth.routes.js';
import { createAuthService } from './modules/auth/auth.service.js';
import { createBookingsRouter, createEventBookingsRouter } from './modules/bookings/bookings.routes.js';
import { createBookingsService } from './modules/bookings/bookings.service.js';
import { createEventsRouter } from './modules/events/events.routes.js';
import { createEventsService } from './modules/events/events.service.js';

/**
 * Builds the Express application.
 * Dependencies are injected so tests can supply their own (e.g. a client bound to the test DB).
 */
export function createApp({ prisma = defaultPrisma } = {}) {
  const app = express();

  app.use(cors({ origin: config.corsOrigin }));
  app.use(express.json());

  app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

  const authenticate = createAuthenticate({ prisma });
  const authService = createAuthService({ prisma });
  const eventsService = createEventsService({ prisma });
  const bookingsService = createBookingsService({ prisma });

  app.use('/api/auth', createAuthRouter({ authService }));
  app.use(
    '/api/events',
    authenticate,
    createEventsRouter({ eventsService }),
    createEventBookingsRouter({ bookingsService }),
  );
  app.use('/api/bookings', authenticate, createBookingsRouter({ bookingsService }));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
