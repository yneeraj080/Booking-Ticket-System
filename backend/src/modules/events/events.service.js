import { ConflictError, NotFoundError } from '../../errors.js';
import { isUniqueViolation } from '../../lib/prismaErrors.js';
import { toEventResponse } from './event.presenter.js';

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

  /**
   * Upcoming events (not started yet) matching every given filter, soonest first.
   * Text filters are partial and case-insensitive; ranges are inclusive.
   */
  async function searchUpcoming({ name, venue, category, dateFrom, dateTo, minPrice, maxPrice } = {}) {
    const where = {
      startsAt: { gt: new Date(), gte: dateFrom, lte: dateTo },
      ticketPrice: { gte: minPrice, lte: maxPrice },
      category,
    };
    if (name) where.name = { contains: name, mode: 'insensitive' };
    if (venue) where.venue = { contains: venue, mode: 'insensitive' };

    const events = await prisma.event.findMany({
      where,
      orderBy: [{ startsAt: 'asc' }, { id: 'asc' }],
    });
    return events.map(toEventResponse);
  }

  /** Every event that has not started yet, soonest first. */
  const listUpcoming = () => searchUpcoming();

  async function getEvent(id) {
    const event = await prisma.event.findUnique({ where: { id } });
    if (!event) throw new NotFoundError('Event not found');
    return toEventResponse(event);
  }

  return { createEvent, listUpcoming, searchUpcoming, getEvent };
}
