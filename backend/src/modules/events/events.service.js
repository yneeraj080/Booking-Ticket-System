import { ConflictError } from '../../errors.js';
import { isUniqueViolation } from '../../lib/prismaErrors.js';

/** Shapes a database event for API responses (Decimal price -> number, dates -> ISO). */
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

const duplicateCode = (code) => new ConflictError(`An event with code ${code} already exists`);

/** Event catalogue business logic. */
export function createEventsService({ prisma }) {
  async function createEvent(data) {
    try {
      const event = await prisma.event.create({ data });
      return toEventResponse(event);
    } catch (error) {
      // The unique index on `code` is the source of truth, so no racy pre-check is needed.
      if (isUniqueViolation(error)) throw duplicateCode(data.code);
      throw error;
    }
  }

  return { createEvent };
}
