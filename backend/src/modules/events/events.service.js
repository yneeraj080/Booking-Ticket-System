import { ConflictError, NotFoundError } from '../../errors.js';
import { isRecordNotFound, isUniqueViolation } from '../../lib/prismaErrors.js';
import { toEventResponse } from './event.presenter.js';

const duplicateCode = (code) => new ConflictError(`An event with code ${code} already exists`);
const eventNotFound = () => new NotFoundError('Event not found');

async function writeEvent(operation, code) {
  try {
    return toEventResponse(await operation());
  } catch (error) {
    if (isUniqueViolation(error)) throw duplicateCode(code);
    if (isRecordNotFound(error)) throw eventNotFound();
    throw error;
  }
}

export function createEventsService({ prisma }) {
  const createEvent = (data) => writeEvent(() => prisma.event.create({ data }), data.code);

  const updateEvent = (id, changes) =>
    writeEvent(() => prisma.event.update({ where: { id }, data: changes }), changes.code);

  const addSeats = (id, seats) =>
    writeEvent(() =>
      prisma.event.update({ where: { id }, data: { seatsAvailable: { increment: seats } } }),
    );

  async function deleteEvent(id) {
    await writeEvent(() => prisma.event.delete({ where: { id } }));
  }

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

  const listUpcoming = () => searchUpcoming();

  async function getEvent(id) {
    const event = await prisma.event.findUnique({ where: { id } });
    if (!event) throw eventNotFound();
    return toEventResponse(event);
  }

  return {
    createEvent,
    updateEvent,
    addSeats,
    deleteEvent,
    listUpcoming,
    searchUpcoming,
    getEvent,
  };
}
