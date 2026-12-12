import { ValidationError } from '../errors.js';
export function formatIssues(issues) {
  return issues.map((issue) => ({
    field: issue.path.join('.') || null,
    message: issue.message,
  }));
}

const TARGET_KEYS = { body: 'body', query: 'validatedQuery', params: 'validatedParams' };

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
