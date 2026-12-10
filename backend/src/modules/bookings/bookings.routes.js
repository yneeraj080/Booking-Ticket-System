import { Router } from 'express';
import { validateBody, validateParams } from '../../middleware/validate.js';
import { eventIdParamsSchema } from '../events/events.schemas.js';
import { bookingIdParamsSchema, bookTicketsSchema } from './bookings.schemas.js';

/** Booking routes nested under an event: mounted at /api/events (behind authentication). */
export function createEventBookingsRouter({ bookingsService }) {
  const router = Router();

  router.post(
    '/:id/book',
    validateParams(eventIdParamsSchema),
    validateBody(bookTicketsSchema),
    async (req, res) => {
      const booking = await bookingsService.bookTickets({
        userId: req.user.id,
        eventId: req.validatedParams.id,
        tickets: req.body.tickets,
      });
      res.status(201).json(booking);
    },
  );

  return router;
}

/** The current user's bookings: mounted at /api/bookings (behind authentication). */
export function createBookingsRouter({ bookingsService }) {
  const router = Router();

  router.get('/me', async (req, res) => {
    res.json(await bookingsService.listForUser(req.user.id));
  });

  router.post('/:id/cancel', validateParams(bookingIdParamsSchema), async (req, res) => {
    const booking = await bookingsService.cancelBooking({
      bookingId: req.validatedParams.id,
      userId: req.user.id,
    });
    res.json(booking);
  });

  return router;
}
