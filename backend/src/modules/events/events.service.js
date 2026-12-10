import { ConflictError } from '../../errors.js';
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

  return { createEvent };
}
