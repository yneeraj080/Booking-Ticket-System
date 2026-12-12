import { z } from 'zod';
import { idParamsSchema } from '../../lib/schemas.js';

const WHOLE_NUMBER = 'Number of tickets must be a whole number';

export const bookTicketsSchema = z.object({
  tickets: z
    .number({ error: WHOLE_NUMBER })
    .int(WHOLE_NUMBER)
    .min(1, 'You must book at least 1 ticket'),
});

export const bookingIdParamsSchema = idParamsSchema('Booking');
