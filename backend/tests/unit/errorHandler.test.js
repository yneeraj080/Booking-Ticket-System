import { describe, expect, it, vi } from 'vitest';
import { ConflictError, ValidationError } from '../../src/errors.js';
import { errorHandler } from '../../src/middleware/errorHandler.js';

/** Minimal stand-in for an Express response that records what was sent. */
function fakeResponse() {
  const res = {};
  res.status = vi.fn(() => res);
  res.json = vi.fn(() => res);
  return res;
}

describe('errorHandler', () => {
  it('maps domain errors to their status code and message', () => {
    const res = fakeResponse();

    errorHandler(new ConflictError('Taken'), {}, res, vi.fn());

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({ error: { message: 'Taken' } });
  });

  it('includes validation details when present', () => {
    const res = fakeResponse();
    const details = [{ field: 'name', message: 'Name is required' }];

    errorHandler(new ValidationError('Validation failed', details), {}, res, vi.fn());

    expect(res.json).toHaveBeenCalledWith({ error: { message: 'Validation failed', details } });
  });

  it('hides unexpected errors behind a generic 500', () => {
    const res = fakeResponse();
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

    errorHandler(new Error('database password is hunter2'), {}, res, vi.fn());

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: { message: 'Internal server error' } });
    consoleError.mockRestore();
  });
});
