import { z } from 'zod';

/** Schema for a route with a numeric `:id` parameter, e.g. idParamsSchema('Event'). */
export const idParamsSchema = (resource) =>
  z.object({
    id: z.coerce
      .number({ error: `${resource} id must be a number` })
      .int(`${resource} id must be a whole number`)
      .positive(`${resource} id must be positive`),
  });
