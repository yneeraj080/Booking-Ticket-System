import { Router } from 'express';
import { requireRole } from '../../middleware/auth.js';
import { validateBody, validateParams, validateQuery } from '../../middleware/validate.js';
import {
  addSeatsSchema,
  createEventSchema,
  eventIdParamsSchema,
  searchEventsQuerySchema,
  updateEventSchema,
} from './events.schemas.js';

export function createEventsRouter({ eventsService }) {
  const router = Router();
  const adminOnly = requireRole('ADMIN');
  const withEventId = validateParams(eventIdParamsSchema);

  router.get('/', async (req, res) => {
    res.json(await eventsService.listUpcoming());
  });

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

  router.put('/:id', adminOnly, withEventId, validateBody(updateEventSchema), async (req, res) => {
    res.json(await eventsService.updateEvent(req.validatedParams.id, req.body));
  });

  router.post('/:id/add-seats', adminOnly, withEventId, validateBody(addSeatsSchema), async (req, res) => {
    res.json(await eventsService.addSeats(req.validatedParams.id, req.body.seats));
  });

  router.delete('/:id', adminOnly, withEventId, async (req, res) => {
    await eventsService.deleteEvent(req.validatedParams.id);
    res.status(204).end();
  });

  return router;
}
