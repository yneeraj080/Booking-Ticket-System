import { prisma } from './db.js';

/**
 * Inserts a booking directly (no seat bookkeeping). Useful for arranging
 * states such as an old booking or one for an event that has since started.
 */
export function insertBooking({ user, event, tickets = 1, status = 'confirmed', bookedAt = new Date() }) {
  const unitPrice = Number(event.ticketPrice);
  return prisma.booking.create({
    data: {
      userId: user.id,
      eventId: event.id,
      tickets,
      unitPrice,
      totalPrice: unitPrice * tickets,
      status,
      bookedAt,
      cancelledAt: status === 'cancelled' ? new Date() : null,
    },
  });
}
