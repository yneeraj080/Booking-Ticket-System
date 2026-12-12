import { z } from 'zod';
import { idParamsSchema } from '../../lib/schemas.js';

export const CATEGORIES = [
  'concert',
  'conference',
  'sports',
  'theatre',
  'comedy',
  'festival',
  'other',
];

const hasAtMostTwoDecimals = (value) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-9;

const requiredText = (label, max) =>
  z
    .string({ error: `${label} is required` })
    .trim()
    .min(1, `${label} is required`)
    .max(max, `${label} must be at most ${max} characters`);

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

export const createEventSchema = z.object(eventFields);

export const updateEventSchema = z
  .object(eventFields)
  .partial()
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: 'Provide at least one field to update',
  });

const WHOLE_SEATS = 'Number of seats must be a whole number';

export const addSeatsSchema = z.object({
  seats: z
    .number({ error: WHOLE_SEATS })
    .int(WHOLE_SEATS)
    .min(1, 'You must add at least 1 seat')
    .max(1_000_000, 'Number of seats is too large'),
});

const optionalQueryParam = (schema) =>
  z.preprocess((value) => (value === '' ? undefined : value), schema.optional());

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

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

export const eventIdParamsSchema = idParamsSchema('Event');
