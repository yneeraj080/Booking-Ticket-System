import { ConflictError, ForbiddenError, NotFoundError } from '../../errors.js';
import { toBookingResponse } from './booking.presenter.js';

async function lockEventRow(tx, id) {
  const rows = await tx.$queryRaw`SELECT id FROM "Event" WHERE id = ${id} FOR UPDATE`;
  return rows.length > 0;
}

async function lockBookingRow(tx, id) {
  const rows = await tx.$queryRaw`SELECT id FROM "Booking" WHERE id = ${id} FOR UPDATE`;
  return rows.length > 0;
}

function assertBookable(event, tickets, now) {
  if (event.startsAt <= now) throw new ConflictError('This event has already started');
  if (event.seatsAvailable === 0) throw new ConflictError('This event is sold out');
  if (tickets > event.seatsAvailable) {
    const seats = event.seatsAvailable === 1 ? '1 seat is' : `${event.seatsAvailable} seats are`;
    throw new ConflictError(`Only ${seats} available`);
  }
}

function assertCancellable(booking, userId, now) {
  if (booking.userId !== userId) throw new ForbiddenError('You can only cancel your own bookings');
  if (booking.status === 'cancelled') throw new ConflictError('This booking is already cancelled');
  if (booking.event.startsAt <= now) {
    throw new ConflictError('Bookings cannot be cancelled after the event has started');
  }
}

export function createBookingsService({ prisma }) {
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
          unitPrice: event.ticketPrice,
          totalPrice: event.ticketPrice.mul(tickets),
        },
        include: { event: true },
      });
      return toBookingResponse(booking);
    });
  }

  async function listForUser(userId) {
    const bookings = await prisma.booking.findMany({
      where: { userId },
      include: { event: true },
      orderBy: [{ bookedAt: 'desc' }, { id: 'desc' }],
    });
    const now = new Date();
    return bookings.map((booking) => toBookingResponse(booking, now));
  }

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
