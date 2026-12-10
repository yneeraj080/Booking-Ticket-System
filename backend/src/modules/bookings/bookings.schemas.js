import { z } from 'zod';

const WHOLE_NUMBER = 'Number of tickets must be a whole number';

/** Body of POST /api/events/:id/book. */
export const bookTicketsSchema = z.object({
  tickets: z
    .number({ error: WHOLE_NUMBER })
    .int(WHOLE_NUMBER)
    .min(1, 'You must book at least 1 ticket'),
});
