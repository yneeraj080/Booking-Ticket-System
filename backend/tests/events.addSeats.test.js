import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { createAdmin, createUser } from './helpers/auth.js';
import { prisma, resetDatabase } from './helpers/db.js';
import { insertEvent } from './helpers/events.js';

const app = createApp();
let adminAuth;
let userAuth;

const addSeats = (eventId, body, auth = adminAuth) =>
  request(app).post(`/api/events/${eventId}/add-seats`).set('Authorization', auth).send(body);

beforeEach(async () => {
  await resetDatabase();
  ({ auth: adminAuth } = await createAdmin());
  ({ auth: userAuth } = await createUser());
});
afterAll(() => prisma.$disconnect());

describe('POST /api/events/:id/add-seats', () => {
  it('forbids regular users with 403', async () => {
    const event = await insertEvent({ seatsAvailable: 10 });

    const res = await addSeats(event.id, { seats: 50 }, userAuth);

    expect(res.status).toBe(403);
    expect((await prisma.event.findUnique({ where: { id: event.id } })).seatsAvailable).toBe(10);
  });

  it('adds seats and returns the updated event', async () => {
    const event = await insertEvent({ seatsAvailable: 10 });

    const res = await addSeats(event.id, { seats: 50 });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: event.id, seatsAvailable: 60 });
  });

  it('re-opens a sold-out event for booking', async () => {
    const event = await insertEvent({ seatsAvailable: 0 });
    await addSeats(event.id, { seats: 5 });

    const res = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', userAuth)
      .send({ tickets: 5 });

    expect(res.status).toBe(201);
  });

  it.each([
    ['zero', { seats: 0 }],
    ['negative', { seats: -10 }],
    ['fractional', { seats: 2.5 }],
    ['missing', {}],
  ])('rejects a %s seat count with 400', async (_case, body) => {
    const event = await insertEvent({ seatsAvailable: 10 });

    const res = await addSeats(event.id, body);

    expect(res.status).toBe(400);
    expect(res.body.error.details).toContainEqual(expect.objectContaining({ field: 'seats' }));
    expect((await prisma.event.findUnique({ where: { id: event.id } })).seatsAvailable).toBe(10);
  });

  it('returns 404 for an unknown event', async () => {
    const res = await addSeats(999999, { seats: 5 });

    expect(res.status).toBe(404);
  });
});
