import { ValidationError } from '../errors.js';

/** Flattens Zod issues into `[{ field, message }]` that clients can map onto form fields. */
export function formatIssues(issues) {
  return issues.map((issue) => ({
    field: issue.path.join('.') || null,
    message: issue.message,
  }));
}

/**
 * Validates part of the request against a Zod schema and replaces it with the
 * parsed (trimmed / coerced / stripped-of-unknown-keys) result.
 */
function validate(schema, source) {
  return (req, res, next) => {
    const result = schema.safeParse(req[source] ?? {});
    if (!result.success) {
      throw new ValidationError('Validation failed', formatIssues(result.error.issues));
    }
    // Express 5 makes req.query a getter, so store query results separately.
    if (source === 'query') req.validatedQuery = result.data;
    else req[source] = result.data;
    next();
  };
}

export const validateBody = (schema) => validate(schema, 'body');
export const validateQuery = (schema) => validate(schema, 'query');
