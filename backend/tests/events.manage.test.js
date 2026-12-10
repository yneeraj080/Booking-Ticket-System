import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { createAdmin, createUser } from './helpers/auth.js';
import { prisma, resetDatabase } from './helpers/db.js';
import { daysFromNow, insertEvent } from './helpers/events.js';

const app = createApp();
let adminAuth;
let userAuth;
let event;

beforeEach(async () => {
  await resetDatabase();
  ({ auth: adminAuth } = await createAdmin());
  ({ auth: userAuth } = await createUser());
  event = await insertEvent({ code: 'JAZZ-01', name: 'Jazz Evening', ticketPrice: 300 });
});
afterAll(() => prisma.$disconnect());

describe('PUT /api/events/:id', () => {
  const update = (id, body, auth = adminAuth) =>
    request(app).put(`/api/events/${id}`).set('Authorization', auth).send(body);

  it('forbids regular users with 403 and leaves the event unchanged', async () => {
    const res = await update(event.id, { name: 'Hijacked' }, userAuth);

    expect(res.status).toBe(403);
    expect((await prisma.event.findUnique({ where: { id: event.id } })).name).toBe('Jazz Evening');
  });

  it('updates only the fields that are sent', async () => {
    const startsAt = daysFromNow(60).toISOString();

    const res = await update(event.id, { name: 'Late Night Jazz', ticketPrice: 450.5, startsAt });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      id: event.id,
      code: 'JAZZ-01',
      name: 'Late Night Jazz',
      venue: event.venue,
      ticketPrice: 450.5,
      startsAt,
    });
  });

  it('allows an event to keep its own code', async () => {
    const res = await update(event.id, { code: 'jazz-01', name: 'Renamed' });

    expect(res.status).toBe(200);
    expect(res.body.code).toBe('JAZZ-01');
  });

  it("rejects changing the code to another event's code with 409", async () => {
    await insertEvent({ code: 'ROCK-01' });

    const res = await update(event.id, { code: 'rock-01' });

    expect(res.status).toBe(409);
    expect(res.body.error.message).toBe('An event with code ROCK-01 already exists');
    expect((await prisma.event.findUnique({ where: { id: event.id } })).code).toBe('JAZZ-01');
  });

  it('returns 404 for an unknown event', async () => {
    const res = await update(999999, { name: 'Ghost' });

    expect(res.status).toBe(404);
  });

  it.each([
    ['the body is empty', {}],
    ['the date is in the past', { startsAt: daysFromNow(-1).toISOString() }],
    ['the price is negative', { ticketPrice: -1 }],
    ['the category is unknown', { category: 'opera-ballet' }],
    ['the name is blank', { name: ' ' }],
  ])('rejects the update with 400 when %s', async (_case, body) => {
    const res = await update(event.id, body);

    expect(res.status).toBe(400);
  });
});

describe('DELETE /api/events/:id', () => {
  const remove = (id, auth = adminAuth) =>
    request(app).delete(`/api/events/${id}`).set('Authorization', auth);

  it('forbids regular users with 403', async () => {
    const res = await remove(event.id, userAuth);

    expect(res.status).toBe(403);
    expect(await prisma.event.count()).toBe(1);
  });

  it('deletes the event and returns 204', async () => {
    const res = await remove(event.id);

    expect(res.status).toBe(204);
    expect(await prisma.event.count()).toBe(0);
  });

  it('returns 404 for an unknown event', async () => {
    const res = await remove(999999);

    expect(res.status).toBe(404);
  });
});
