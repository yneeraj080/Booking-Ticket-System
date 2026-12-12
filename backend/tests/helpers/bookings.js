import { prisma } from './db.js';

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
