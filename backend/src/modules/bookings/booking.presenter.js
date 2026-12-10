/**
 * Shapes a booking (loaded with its event) for API responses.
 * `cancellable` tells clients whether the Cancel action is currently allowed,
 * so the rule lives in one place instead of being re-implemented in the UI.
 */
export function toBookingResponse(booking, now = new Date()) {
  const { event } = booking;
  return {
    id: booking.id,
    tickets: booking.tickets,
    unitPrice: Number(booking.unitPrice),
    totalPrice: Number(booking.totalPrice),
    status: booking.status,
    bookedAt: booking.bookedAt.toISOString(),
    cancelledAt: booking.cancelledAt?.toISOString() ?? null,
    cancellable: booking.status === 'confirmed' && event.startsAt > now,
    event: {
      id: event.id,
      code: event.code,
      name: event.name,
      venue: event.venue,
      category: event.category,
      startsAt: event.startsAt.toISOString(),
    },
  };
}
