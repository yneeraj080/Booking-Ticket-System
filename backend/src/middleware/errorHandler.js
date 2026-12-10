import { AppError, NotFoundError } from '../errors.js';

/** Catches requests that matched no route. */
export function notFoundHandler(req, res, next) {
  next(new NotFoundError(`Route ${req.method} ${req.originalUrl} not found`));
}

/**
 * Converts any thrown error into a consistent JSON shape:
 *   { "error": { "message": "...", "details": [...] } }
 * Unknown errors become a generic 500 so internals are not leaked to clients.
 */
// eslint-disable-next-line no-unused-vars -- Express identifies error handlers by their 4 arguments
export function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    const body = { message: err.message };
    if (err.details) body.details = err.details;
    return res.status(err.statusCode).json({ error: body });
  }

  // Malformed JSON body sent by the client.
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { message: 'Request body is not valid JSON' } });
  }

  console.error(err);
  return res.status(500).json({ error: { message: 'Internal server error' } });
}
