import { vi } from 'vitest';

/** A JSON (or empty, for 204) Response like the backend sends. */
export function jsonResponse(status, body) {
  return new Response(status === 204 ? null : JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

/**
 * Replaces global fetch with a tiny fake backend.
 * `routes` maps "METHOD /path" (path without the /api base or query string) to either
 * a `[status, body]` pair or a function `(request) => [status, body]`.
 * Returns the mock, whose `requests` array records every call for assertions.
 */
export function mockApi(routes) {
  const requests = [];

  const fetchMock = vi.fn(async (url, options = {}) => {
    const parsed = new URL(url);
    const path = parsed.pathname.replace(/^\/api/, '');
    const method = options.method ?? 'GET';
    const request = {
      method,
      path,
      query: Object.fromEntries(parsed.searchParams),
      body: options.body ? JSON.parse(options.body) : undefined,
      headers: options.headers ?? {},
    };
    requests.push(request);

    const handler = routes[`${method} ${path}`];
    if (!handler) return jsonResponse(404, { error: { message: `No mock for ${method} ${path}` } });
    const [status, body] = typeof handler === 'function' ? handler(request) : handler;
    return jsonResponse(status, body);
  });

  fetchMock.requests = requests;
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}
