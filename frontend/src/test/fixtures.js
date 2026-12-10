const HOUR_MS = 60 * 60 * 1000;

/** ISO timestamp `hours` from now (negative for the past). */
export const hoursFromNow = (hours) => new Date(Date.now() + hours * HOUR_MS).toISOString();

let nextId = 100;

/** An event as GET /api/events returns it; override any field. */
export function buildEvent(overrides = {}) {
  nextId += 1;
  return {
    id: nextId,
    code: `EVT-${nextId}`,
    name: 'Indie Rock Night',
    venue: 'Blue Frog, Mumbai',
    category: 'concert',
    description: 'Three bands, one stage.',
    startsAt: hoursFromNow(24 * 5),
    ticketPrice: 799,
    seatsAvailable: 120,
    createdAt: hoursFromNow(-24),
    updatedAt: hoursFromNow(-24),
    ...overrides,
  };
}

/** A booking as GET /api/bookings/me returns it; override any field. */
export function buildBooking(overrides = {}) {
  nextId += 1;
  const event = overrides.event ?? buildEvent();
  return {
    id: nextId,
    tickets: 2,
    unitPrice: event.ticketPrice,
    totalPrice: event.ticketPrice * 2,
    status: 'confirmed',
    bookedAt: hoursFromNow(-2),
    cancelledAt: null,
    cancellable: true,
    ...overrides,
    event: {
      id: event.id,
      code: event.code,
      name: event.name,
      venue: event.venue,
      category: event.category,
      startsAt: event.startsAt,
    },
  };
}
