import { Router } from 'express';
import { requireRole } from '../../middleware/auth.js';
import { validateBody, validateParams, validateQuery } from '../../middleware/validate.js';
import { createEventSchema, eventIdParamsSchema, searchEventsQuerySchema } from './events.schemas.js';

/** HTTP layer for /api/events. Every route requires a logged-in user. */
export function createEventsRouter({ eventsService, authenticate }) {
  const router = Router();
  const adminOnly = requireRole('ADMIN');
  const withEventId = validateParams(eventIdParamsSchema);

  router.use(authenticate);

  router.get('/', async (req, res) => {
    res.json(await eventsService.listUpcoming());
  });

  // Declared before `/:id` so "search" is not mistaken for an event id.
  router.get('/search', validateQuery(searchEventsQuerySchema), async (req, res) => {
    res.json(await eventsService.searchUpcoming(req.validatedQuery));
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
