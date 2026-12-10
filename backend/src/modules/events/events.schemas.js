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

/** Body of PUT /api/events/:id: any subset of the event fields, but at least one. */
export const updateEventSchema = z
  .object(eventFields)
  .partial()
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: 'Provide at least one field to update',
  });

const WHOLE_SEATS = 'Number of seats must be a whole number';

/** Body of POST /api/events/:id/add-seats. */
export const addSeatsSchema = z.object({
  seats: z
    .number({ error: WHOLE_SEATS })
    .int(WHOLE_SEATS)
    .min(1, 'You must add at least 1 seat')
    .max(1_000_000, 'Number of seats is too large'),
});

/** Treats `?field=` (empty string) the same as the field being absent. */
const optionalQueryParam = (schema) =>
  z.preprocess((value) => (value === '' ? undefined : value), schema.optional());

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Accepts `YYYY-MM-DD` or a full ISO date-time. A bare date expands to the
 * start of that day (UTC) for `dateFrom` and the end of that day for `dateTo`,
 * so date ranges are inclusive.
 */
const queryDate = (field, { endOfDay }) =>
  z
    .union([z.iso.date(), z.iso.datetime({ offset: true })], {
      error: `${field} must be a date (YYYY-MM-DD) or an ISO 8601 date-time`,
    })
    .transform((value) =>
      DATE_ONLY.test(value)
        ? new Date(`${value}T${endOfDay ? '23:59:59.999' : '00:00:00.000'}Z`)
        : new Date(value),
    );

const queryPrice = (field) =>
  z.coerce
    .number({ error: `${field} must be a number` })
    .min(0, `${field} cannot be negative`);

/** Query string of GET /api/events/search. Every filter is optional and they combine with AND. */
export const searchEventsQuerySchema = z
  .object({
    name: optionalQueryParam(z.string().trim().max(200)),
    venue: optionalQueryParam(z.string().trim().max(200)),
    category: optionalQueryParam(eventFields.category),
    dateFrom: optionalQueryParam(queryDate('dateFrom', { endOfDay: false })),
    dateTo: optionalQueryParam(queryDate('dateTo', { endOfDay: true })),
    minPrice: optionalQueryParam(queryPrice('minPrice')),
    maxPrice: optionalQueryParam(queryPrice('maxPrice')),
  })
  .superRefine(({ minPrice, maxPrice, dateFrom, dateTo }, ctx) => {
    if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
      ctx.addIssue({
        code: 'custom',
        path: ['maxPrice'],
        message: 'maxPrice must be greater than or equal to minPrice',
      });
    }
    if (dateFrom && dateTo && dateFrom > dateTo) {
      ctx.addIssue({ code: 'custom', path: ['dateTo'], message: 'dateTo must be on or after dateFrom' });
    }
  });

/** Route parameter `:id`, shared by every per-event route. */
export const eventIdParamsSchema = z.object({
  id: z.coerce
    .number({ error: 'Event id must be a number' })
    .int('Event id must be a whole number')
    .positive('Event id must be positive'),
});
