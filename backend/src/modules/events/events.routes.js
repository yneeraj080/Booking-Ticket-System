import { Router } from 'express';
import { requireRole } from '../../middleware/auth.js';
import { validateBody } from '../../middleware/validate.js';
import { createEventSchema } from './events.schemas.js';

/** HTTP layer for /api/events. Every route requires a logged-in user. */
export function createEventsRouter({ eventsService, authenticate }) {
  const router = Router();
  const adminOnly = requireRole('ADMIN');

  router.use(authenticate);

  router.post('/', adminOnly, validateBody(createEventSchema), async (req, res) => {
    const event = await eventsService.createEvent(req.body);
    res.status(201).json(event);
  });

  return router;
}
