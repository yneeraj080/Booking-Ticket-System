import { afterEach, describe, expect, it, vi } from 'vitest';
import { jsonResponse, mockApi } from '../test/fetchMock.js';
import { saveSession } from '../utils/session.js';
import { ApiError, apiRequest, setUnauthorizedHandler } from './client.js';

afterEach(() => {
  vi.unstubAllGlobals();
  setUnauthorizedHandler(null);
});

describe('apiRequest', () => {
  it('calls the configured API URL and returns the parsed JSON', async () => {
    const fetchMock = mockApi({ 'GET /events': [200, [{ id: 1 }]] });

    const data = await apiRequest('/events');

    expect(data).toEqual([{ id: 1 }]);
    expect(fetchMock).toHaveBeenCalledWith('http://api.test/api/events', expect.any(Object));
  });

  it('sends a JSON body with the right content type', async () => {
    const fetchMock = mockApi({ 'POST /auth/login': [200, { token: 't' }] });

    await apiRequest('/auth/login', { method: 'POST', body: { email: 'a@b.co' } });

    const [request] = fetchMock.requests;
    expect(request.body).toEqual({ email: 'a@b.co' });
    expect(request.headers['Content-Type']).toBe('application/json');
  });

  it('attaches the bearer token when the user is logged in', async () => {
    saveSession({ token: 'jwt-123', user: { id: 1 } });
    const fetchMock = mockApi({ 'GET /bookings/me': [200, []] });

    await apiRequest('/bookings/me');

    expect(fetchMock.requests[0].headers.Authorization).toBe('Bearer jwt-123');
  });

  it('adds query parameters, skipping empty values', async () => {
    const fetchMock = mockApi({ 'GET /events/search': [200, []] });

    await apiRequest('/events/search', { query: { name: 'rock', venue: '', category: undefined } });

    expect(fetchMock.requests[0].query).toEqual({ name: 'rock' });
  });

  it('returns null for 204 No Content', async () => {
    mockApi({ 'DELETE /events/1': [204] });

    expect(await apiRequest('/events/1', { method: 'DELETE' })).toBeNull();
  });

  it('throws an ApiError carrying the status, message and field details', async () => {
    const details = [{ field: 'email', message: 'Email must be a valid email address' }];
    mockApi({ 'POST /auth/register': [400, { error: { message: 'Validation failed', details } }] });

    const error = await apiRequest('/auth/register', { method: 'POST', body: {} }).catch((e) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 400, message: 'Validation failed', details });
  });

  it('uses a generic message when the error body is not JSON', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('Bad gateway', { status: 502 })));

    const error = await apiRequest('/events').catch((e) => e);

    expect(error).toMatchObject({ status: 502, message: 'Something went wrong (502). Please try again.' });
  });

  it('reports a friendly error when the server cannot be reached', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new TypeError('Failed to fetch'))));

    const error = await apiRequest('/events').catch((e) => e);

    expect(error).toMatchObject({ status: 0, message: 'Cannot reach the server. Check your connection and try again.' });
  });

  it('calls the unauthorised handler when a logged-in request gets 401', async () => {
    saveSession({ token: 'expired', user: { id: 1 } });
    mockApi({ 'GET /events': [401, { error: { message: 'Invalid or expired token' } }] });
    const onUnauthorized = vi.fn();
    setUnauthorizedHandler(onUnauthorized);

    await apiRequest('/events').catch(() => {});

    expect(onUnauthorized).toHaveBeenCalledOnce();
  });

  it('does not treat a failed login (401 without a session) as an expired session', async () => {
    mockApi({ 'POST /auth/login': [401, { error: { message: 'Invalid email or password' } }] });
    const onUnauthorized = vi.fn();
    setUnauthorizedHandler(onUnauthorized);

    await apiRequest('/auth/login', { method: 'POST', body: {} }).catch(() => {});

    expect(onUnauthorized).not.toHaveBeenCalled();
  });
});

describe('jsonResponse helper', () => {
  it('builds an empty body for 204', async () => {
    expect(await jsonResponse(204).text()).toBe('');
  });
});
