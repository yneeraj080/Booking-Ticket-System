import { ValidationError } from '../errors.js';

/** Flattens Zod issues into `[{ field, message }]` that clients can map onto form fields. */
export function formatIssues(issues) {
  return issues.map((issue) => ({
    field: issue.path.join('.') || null,
    message: issue.message,
  }));
}

/**
 * Where parsed results are stored. The body is replaced in place; Express 5 makes
 * `req.query` read-only, so query and route params get their own properties.
 */
const TARGET_KEYS = { body: 'body', query: 'validatedQuery', params: 'validatedParams' };

/**
 * Validates part of the request against a Zod schema and stores the parsed
 * (trimmed / coerced / stripped-of-unknown-keys) result for the handler.
 */
function validate(schema, source) {
  return (req, res, next) => {
    const result = schema.safeParse(req[source] ?? {});
    if (!result.success) {
      throw new ValidationError('Validation failed', formatIssues(result.error.issues));
    }
    req[TARGET_KEYS[source]] = result.data;
    next();
  };
}

export const validateBody = (schema) => validate(schema, 'body');
export const validateQuery = (schema) => validate(schema, 'query');
export const validateParams = (schema) => validate(schema, 'params');
