import { prisma } from './db.js';

const DAY_MS = 24 * 60 * 60 * 1000;

export const daysFromNow = (days) => new Date(Date.now() + days * DAY_MS);

let codeCounter = 0;
const nextCode = () => {
  codeCounter += 1;
  return `EVT-${String(codeCounter).padStart(4, '0')}`;
};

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

export function insertEvent(overrides = {}) {
  const { startsAt, ...rest } = buildEventPayload(overrides);
  return prisma.event.create({
    data: { ...rest, code: rest.code.toUpperCase(), startsAt: new Date(startsAt) },
  });
}
