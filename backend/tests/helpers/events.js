import { prisma } from './db.js';

const DAY_MS = 24 * 60 * 60 * 1000;

/** A date `days` from now (negative for the past). */
export const daysFromNow = (days) => new Date(Date.now() + days * DAY_MS);

let codeCounter = 0;
const nextCode = () => {
  codeCounter += 1;
  return `EVT-${String(codeCounter).padStart(4, '0')}`;
};

/** A valid request body for POST /api/events; override any field per test. */
export function buildEventPayload(overrides = {}) {
  return {
    code: nextCode(),
    name: 'Indie Rock Night',
    venue: 'Blue Frog, Mumbai',
    category: 'concert',
    description: 'An evening of live indie music.',
    startsAt: daysFromNow(30).toISOString(),
    ticketPrice: 49.99,
    seatsAvailable: 100,
    ...overrides,
  };
}

/**
 * Inserts an event directly, bypassing API validation. Needed for states the
 * API would refuse to create, such as an event that has already started.
 */
export function insertEvent(overrides = {}) {
  const { startsAt, ...rest } = buildEventPayload(overrides);
  return prisma.event.create({
    data: { ...rest, code: rest.code.toUpperCase(), startsAt: new Date(startsAt) },
  });
}
