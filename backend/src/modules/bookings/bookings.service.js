import { ConflictError, NotFoundError } from '../../errors.js';
import { toBookingResponse } from './booking.presenter.js';

/** Throws if `tickets` cannot be booked for `event` right now. */
function assertBookable(event, tickets, now) {
  if (event.startsAt <= now) throw new ConflictError('This event has already started');
  if (event.seatsAvailable === 0) throw new ConflictError('This event is sold out');
  if (tickets > event.seatsAvailable) {
    const seats = event.seatsAvailable === 1 ? '1 seat is' : `${event.seatsAvailable} seats are`;
    throw new ConflictError(`Only ${seats} available`);
  }
}

/** Ticket booking business logic. */
export function createBookingsService({ prisma }) {
  /**
   * Books tickets atomically. The event row is locked (SELECT ... FOR UPDATE)
   * for the length of the transaction, so concurrent bookings for the same
   * event queue up and each sees the true number of seats left.
   */
  function bookTickets({ userId, eventId, tickets }) {
    return prisma.$transaction(async (tx) => {
      const locked = await tx.$queryRaw`SELECT id FROM "Event" WHERE id = ${eventId} FOR UPDATE`;
      if (locked.length === 0) throw new NotFoundError('Event not found');

      const event = await tx.event.findUnique({ where: { id: eventId } });
      assertBookable(event, tickets, new Date());

      await tx.event.update({
        where: { id: eventId },
        data: { seatsAvailable: { decrement: tickets } },
      });

      const booking = await tx.booking.create({
        data: {
          userId,
          eventId,
          tickets,
          // Price is captured now; later changes to the event price do not affect it.
          unitPrice: event.ticketPrice,
          totalPrice: event.ticketPrice.mul(tickets),
        },
        include: { event: true },
      });
      return toBookingResponse(booking);
    });
  }

  /** All of a user's bookings (any status), most recent first. */
  async function listForUser(userId) {
    const bookings = await prisma.booking.findMany({
      where: { userId },
      include: { event: true },
      orderBy: [{ bookedAt: 'desc' }, { id: 'desc' }],
    });
    const now = new Date();
    return bookings.map((booking) => toBookingResponse(booking, now));
  }

  return { bookTickets, listForUser };
}
