import { ConflictError, ForbiddenError, NotFoundError } from '../../errors.js';
import { toBookingResponse } from './booking.presenter.js';

/**
 * Row locks (SELECT ... FOR UPDATE) held until the surrounding transaction ends.
 * Concurrent transactions touching the same row wait their turn. Each returns
 * false when the row does not exist.
 */
async function lockEventRow(tx, id) {
  const rows = await tx.$queryRaw`SELECT id FROM "Event" WHERE id = ${id} FOR UPDATE`;
  return rows.length > 0;
}

async function lockBookingRow(tx, id) {
  const rows = await tx.$queryRaw`SELECT id FROM "Booking" WHERE id = ${id} FOR UPDATE`;
  return rows.length > 0;
}

/** Throws if `tickets` cannot be booked for `event` right now. */
function assertBookable(event, tickets, now) {
  if (event.startsAt <= now) throw new ConflictError('This event has already started');
  if (event.seatsAvailable === 0) throw new ConflictError('This event is sold out');
  if (tickets > event.seatsAvailable) {
    const seats = event.seatsAvailable === 1 ? '1 seat is' : `${event.seatsAvailable} seats are`;
    throw new ConflictError(`Only ${seats} available`);
  }
}

/** Throws unless `userId` may cancel `booking` right now. */
function assertCancellable(booking, userId, now) {
  if (booking.userId !== userId) throw new ForbiddenError('You can only cancel your own bookings');
  if (booking.status === 'cancelled') throw new ConflictError('This booking is already cancelled');
  if (booking.event.startsAt <= now) {
    throw new ConflictError('Bookings cannot be cancelled after the event has started');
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
      if (!(await lockEventRow(tx, eventId))) throw new NotFoundError('Event not found');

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

  /**
   * Cancels a booking and returns its tickets to the event. The booking row is
   * locked first, so two simultaneous cancel requests cannot both succeed and
   * return the seats twice.
   */
  function cancelBooking({ bookingId, userId }) {
    return prisma.$transaction(async (tx) => {
      if (!(await lockBookingRow(tx, bookingId))) throw new NotFoundError('Booking not found');

      const booking = await tx.booking.findUnique({
        where: { id: bookingId },
        include: { event: true },
      });
      const now = new Date();
      assertCancellable(booking, userId, now);

      await tx.event.update({
        where: { id: booking.eventId },
        data: { seatsAvailable: { increment: booking.tickets } },
      });
      const cancelled = await tx.booking.update({
        where: { id: bookingId },
        data: { status: 'cancelled', cancelledAt: now },
        include: { event: true },
      });
      return toBookingResponse(cancelled, now);
    });
  }

  return { bookTickets, listForUser, cancelBooking };
}
