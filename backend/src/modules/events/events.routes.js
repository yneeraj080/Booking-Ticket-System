import { Router } from 'express';
import { requireRole } from '../../middleware/auth.js';
import { validateBody, validateParams } from '../../middleware/validate.js';
import { createEventSchema, eventIdParamsSchema } from './events.schemas.js';

/** HTTP layer for /api/events. Every route requires a logged-in user. */
export function createEventsRouter({ eventsService, authenticate }) {
  const router = Router();
  const adminOnly = requireRole('ADMIN');
  const withEventId = validateParams(eventIdParamsSchema);

  router.use(authenticate);

  router.get('/', async (req, res) => {
    res.json(await eventsService.listUpcoming());
  });

  router.post('/', adminOnly, validateBody(createEventSchema), async (req, res) => {
    const event = await eventsService.createEvent(req.body);
    res.status(201).json(event);
  });

  router.get('/:id', withEventId, async (req, res) => {
    res.json(await eventsService.getEvent(req.validatedParams.id));
  });

  return router;
}
