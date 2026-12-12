import { getSession } from '../utils/session.js';

export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api';
export class ApiError extends Error {
  constructor(status, message, details = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

let onUnauthorized = null;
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
  }
  return { message: `Something went wrong (${response.status}). Please try again.` };
}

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
  if (response.status === 401 && session) onUnauthorized?.();
  throw new ApiError(response.status, message, details);
}
