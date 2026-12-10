import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { createUser } from './helpers/auth.js';
import { prisma, resetDatabase } from './helpers/db.js';
import { daysFromNow, insertEvent } from './helpers/events.js';

const app = createApp();
let auth;

/** Calls the search endpoint and returns the response. */
const search = (query) =>
  request(app).get('/api/events/search').query(query).set('Authorization', auth);

/** Names of the events in a search response, in order. */
const names = (res) => res.body.map((event) => event.name);

// The catalogue is read-only in this file, so it is created once.
beforeAll(async () => {
  await resetDatabase();
  ({ auth } = await createUser());

  await insertEvent({
    name: 'Indie Rock Night',
    venue: 'Blue Frog, Mumbai',
    category: 'concert',
    startsAt: daysFromNow(5).toISOString(),
    ticketPrice: 500,
  });
  await insertEvent({
    name: 'React Summit',
    venue: 'NESCO, Mumbai',
    category: 'conference',
    startsAt: daysFromNow(15).toISOString(),
    ticketPrice: 2500,
  });
  await insertEvent({
    name: 'Cricket League Final',
    venue: 'Wankhede Stadium',
    category: 'sports',
    startsAt: daysFromNow(25).toISOString(),
    ticketPrice: 1500,
  });
  await insertEvent({
    name: 'Hamlet',
    venue: 'Prithvi Theatre',
    category: 'theatre',
    startsAt: daysFromNow(40).toISOString(),
    ticketPrice: 800,
  });
  await insertEvent({
    name: 'Old Rock Show',
    venue: 'Blue Frog, Mumbai',
    category: 'concert',
    startsAt: daysFromNow(-3).toISOString(),
    ticketPrice: 300,
  });
});
afterAll(() => prisma.$disconnect());

describe('GET /api/events/search', () => {
  it('requires authentication', async () => {
    const res = await request(app).get('/api/events/search');

    expect(res.status).toBe(401);
  });

  it('returns every upcoming event, soonest first, when no filter is given', async () => {
    const res = await search({});

    expect(res.status).toBe(200);
    expect(names(res)).toEqual(['Indie Rock Night', 'React Summit', 'Cricket League Final', 'Hamlet']);
  });

  it('matches part of the name, ignoring case, and skips past events', async () => {
    expect(names(await search({ name: 'ROCK' }))).toEqual(['Indie Rock Night']);
  });

  it('matches part of the venue, ignoring case', async () => {
    expect(names(await search({ venue: 'mumbai' }))).toEqual(['Indie Rock Night', 'React Summit']);
  });

  it('filters by category', async () => {
    expect(names(await search({ category: 'sports' }))).toEqual(['Cricket League Final']);
  });

  it('filters by a date range (inclusive)', async () => {
    const res = await search({
      dateFrom: daysFromNow(10).toISOString(),
      dateTo: daysFromNow(30).toISOString(),
    });

    expect(names(res)).toEqual(['React Summit', 'Cricket League Final']);
  });

  it('treats a date-only dateTo as the end of that day (UTC)', async () => {
    const lastDay = daysFromNow(40).toISOString().slice(0, 10);

    const res = await search({ dateFrom: daysFromNow(30).toISOString(), dateTo: lastDay });

    expect(names(res)).toEqual(['Hamlet']);
  });

  it('filters by a price range (inclusive)', async () => {
    expect(names(await search({ minPrice: 800, maxPrice: 1500 }))).toEqual([
      'Cricket League Final',
      'Hamlet',
    ]);
  });

  it('combines several filters', async () => {
    expect(names(await search({ category: 'concert', maxPrice: 1000 }))).toEqual([
      'Indie Rock Night',
    ]);
  });

  it('returns an empty list when nothing matches', async () => {
    const res = await search({ name: 'opera' });

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it.each([
    ['category is unknown', { category: 'opera-ballet' }, 'category'],
    ['minPrice is not a number', { minPrice: 'cheap' }, 'minPrice'],
    ['minPrice is greater than maxPrice', { minPrice: 2000, maxPrice: 100 }, 'maxPrice'],
    ['dateFrom is not a date', { dateFrom: 'tomorrow' }, 'dateFrom'],
    ['dateFrom is after dateTo', { dateFrom: '2030-05-10', dateTo: '2030-05-01' }, 'dateTo'],
  ])('rejects the search with 400 when %s', async (_case, query, field) => {
    const res = await search(query);

    expect(res.status).toBe(400);
    expect(res.body.error.details.map((detail) => detail.field)).toContain(field);
  });
});
