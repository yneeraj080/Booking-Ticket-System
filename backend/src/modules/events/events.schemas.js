import { z } from 'zod';

export const CATEGORIES = [
  'concert',
  'conference',
  'sports',
  'theatre',
  'comedy',
  'festival',
  'other',
];

/** Avoids floating-point surprises: 10.1 * 100 is 1009.9999999999999. */
const hasAtMostTwoDecimals = (value) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-9;

const requiredText = (label, max) =>
  z
    .string({ error: `${label} is required` })
    .trim()
    .min(1, `${label} is required`)
    .max(max, `${label} must be at most ${max} characters`);

/** Field rules shared by create and update. */
const eventFields = {
  code: z
    .string({ error: 'Event code is required' })
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9-]{3,30}$/, 'Event code must be 3-30 letters, digits or hyphens'),
  name: requiredText('Name', 200),
  venue: requiredText('Venue', 200),
  category: z.enum(CATEGORIES, { error: `Category must be one of: ${CATEGORIES.join(', ')}` }),
  description: z
    .string()
    .trim()
    .max(2000, 'Description must be at most 2000 characters')
    .nullable()
    .optional(),
  startsAt: z.iso
    .datetime({ offset: true, error: 'Event date must be a valid ISO 8601 date-time' })
    .transform((value) => new Date(value))
    .refine((date) => date > new Date(), 'Event date must be in the future'),
  ticketPrice: z
    .number({ error: 'Ticket price must be a number' })
    .min(0, 'Ticket price cannot be negative')
    .max(1_000_000, 'Ticket price is too large')
    .refine(hasAtMostTwoDecimals, 'Ticket price can have at most 2 decimal places'),
  seatsAvailable: z
    .number({ error: 'Seats available must be a number' })
    .int('Seats available must be a whole number')
    .min(0, 'Seats available cannot be negative')
    .max(1_000_000, 'Seats available is too large'),
};

/** Body of POST /api/events. */
export const createEventSchema = z.object(eventFields);

/** Route parameter `:id`, shared by every per-event route. */
export const eventIdParamsSchema = z.object({
  id: z.coerce
    .number({ error: 'Event id must be a number' })
    .int('Event id must be a whole number')
    .positive('Event id must be positive'),
});
