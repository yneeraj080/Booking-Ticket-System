import { getSession } from '../utils/session.js';

export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api';

/** Error thrown for every failed request. `details` holds per-field validation messages. */
export class ApiError extends Error {
  constructor(status, message, details = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

let onUnauthorized = null;

/** Registers what happens when a logged-in request is rejected with 401 (e.g. expired token). */
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

function buildUrl(path, query) {
  const url = new URL(`${API_URL}${path}`);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, value);
  }
  return url.toString();
}

async function readErrorBody(response) {
  try {
    const { error } = await response.json();
    if (error?.message) return error;
  } catch {
    // Not JSON (e.g. a proxy error page): fall through to the generic message.
  }
  return { message: `Something went wrong (${response.status}). Please try again.` };
}

/**
 * Sends a request to the StagePass API and returns the parsed JSON body.
 * Throws ApiError on any non-2xx response or network failure.
 */
export async function apiRequest(path, { method = 'GET', body, query } = {}) {
  const session = getSession();
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (session) headers.Authorization = `Bearer ${session.token}`;

  let response;
  try {
    response = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Check your connection and try again.');
  }

  if (response.status === 204) return null;
  if (response.ok) return response.json();

  const { message, details } = await readErrorBody(response);
  // Only a request that carried a token can mean "your session expired";
  // a 401 from the login form just means wrong credentials.
  if (response.status === 401 && session) onUnauthorized?.();
  throw new ApiError(response.status, message, details);
}
