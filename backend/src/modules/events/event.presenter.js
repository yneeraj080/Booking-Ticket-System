/** Shapes a database event for API responses (Decimal price -> number, dates -> ISO strings). */
export function toEventResponse(event) {
  return {
    id: event.id,
    code: event.code,
    name: event.name,
    venue: event.venue,
    category: event.category,
    description: event.description,
    startsAt: event.startsAt.toISOString(),
    ticketPrice: Number(event.ticketPrice),
    seatsAvailable: event.seatsAvailable,
    createdAt: event.createdAt.toISOString(),
    updatedAt: event.updatedAt.toISOString(),
  };
}
