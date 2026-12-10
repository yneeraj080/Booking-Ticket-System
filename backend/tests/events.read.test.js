import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { createUser } from './helpers/auth.js';
import { prisma, resetDatabase } from './helpers/db.js';
import { daysFromNow, insertEvent } from './helpers/events.js';

const app = createApp();
let auth;

beforeEach(async () => {
  await resetDatabase();
  ({ auth } = await createUser());
});
afterAll(() => prisma.$disconnect());

describe('GET /api/events', () => {
  it('requires authentication', async () => {
    const res = await request(app).get('/api/events');

    expect(res.status).toBe(401);
  });

  it('lists only upcoming events, soonest first', async () => {
    await insertEvent({ name: 'Later', startsAt: daysFromNow(20).toISOString() });
    await insertEvent({ name: 'Already happened', startsAt: daysFromNow(-2).toISOString() });
    await insertEvent({ name: 'Sooner', startsAt: daysFromNow(3).toISOString() });

    const res = await request(app).get('/api/events').set('Authorization', auth);

    expect(res.status).toBe(200);
    expect(res.body.map((event) => event.name)).toEqual(['Sooner', 'Later']);
  });

  it('includes sold-out upcoming events so users can see them', async () => {
    await insertEvent({ name: 'Sold out', seatsAvailable: 0 });

    const res = await request(app).get('/api/events').set('Authorization', auth);

    expect(res.body).toHaveLength(1);
    expect(res.body[0].seatsAvailable).toBe(0);
  });

  it('returns prices as numbers and dates as ISO strings', async () => {
    const startsAt = daysFromNow(5);
    await insertEvent({ ticketPrice: 1250.5, startsAt: startsAt.toISOString() });

    const res = await request(app).get('/api/events').set('Authorization', auth);

    expect(res.body[0].ticketPrice).toBe(1250.5);
    expect(res.body[0].startsAt).toBe(startsAt.toISOString());
  });

  it('returns an empty list when nothing is scheduled', async () => {
    const res = await request(app).get('/api/events').set('Authorization', auth);

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});

describe('GET /api/events/:id', () => {
  it('returns a single event', async () => {
    const event = await insertEvent({ name: 'Jazz Evening' });

    const res = await request(app).get(`/api/events/${event.id}`).set('Authorization', auth);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: event.id, name: 'Jazz Evening' });
  });

  it('returns 404 for an unknown event', async () => {
    const res = await request(app).get('/api/events/999999').set('Authorization', auth);

    expect(res.status).toBe(404);
    expect(res.body.error.message).toBe('Event not found');
  });

  it('returns 400 for a non-numeric id', async () => {
    const res = await request(app).get('/api/events/abc').set('Authorization', auth);

    expect(res.status).toBe(400);
  });
});
