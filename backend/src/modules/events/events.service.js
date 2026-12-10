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

  /** Events that have not started yet, soonest first. */
  async function listUpcoming() {
    const events = await prisma.event.findMany({
      where: { startsAt: { gt: new Date() } },
      orderBy: [{ startsAt: 'asc' }, { id: 'asc' }],
    });
    return events.map(toEventResponse);
  }

  async function getEvent(id) {
    const event = await prisma.event.findUnique({ where: { id } });
    if (!event) throw new NotFoundError('Event not found');
    return toEventResponse(event);
  }

  return { createEvent, listUpcoming, getEvent };
}
