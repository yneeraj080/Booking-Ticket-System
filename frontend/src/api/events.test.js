import { afterEach, describe, expect, it, vi } from 'vitest';
import { mockApi } from '../test/fetchMock.js';
import { addSeats, bookTickets, hasActiveFilters, searchEvents, toSearchQuery } from './events.js';

afterEach(() => vi.unstubAllGlobals());

describe('toSearchQuery', () => {
  it('trims text, keeps set filters and drops empty ones', () => {
    expect(toSearchQuery({ name: '  rock ', venue: '', category: 'concert', minPrice: '100' })).toEqual({
      name: 'rock',
      category: 'concert',
      minPrice: '100',
    });
  });

  it("turns a date range into the start and end of those days in the user's timezone", () => {
    // Asia/Kolkata is UTC+5:30.
    expect(toSearchQuery({ dateFrom: '2026-12-14', dateTo: '2026-12-20' })).toEqual({
      dateFrom: '2026-12-13T18:30:00.000Z',
      dateTo: '2026-12-20T18:29:59.999Z',
    });
  });
});

describe('hasActiveFilters', () => {
  it('is false when every filter is blank', () => {
    expect(hasActiveFilters({ name: ' ', venue: '', category: '' })).toBe(false);
  });

  it('is true when any filter has a value', () => {
    expect(hasActiveFilters({ name: '', maxPrice: '500' })).toBe(true);
  });
});

describe('event endpoints', () => {
  it('searches with the converted query string', async () => {
    const fetchMock = mockApi({ 'GET /events/search': [200, []] });

    await searchEvents({ name: 'rock', category: 'concert' });

    expect(fetchMock.requests[0].query).toEqual({ name: 'rock', category: 'concert' });
  });

  it('books tickets with the requested quantity', async () => {
    const fetchMock = mockApi({ 'POST /events/7/book': [201, { id: 1 }] });

    await bookTickets(7, 3);

    expect(fetchMock.requests[0].body).toEqual({ tickets: 3 });
  });

  it('adds seats to an event', async () => {
    const fetchMock = mockApi({ 'POST /events/7/add-seats': [200, { id: 7 }] });

    await addSeats(7, 50);

    expect(fetchMock.requests[0].body).toEqual({ seats: 50 });
  });
});
