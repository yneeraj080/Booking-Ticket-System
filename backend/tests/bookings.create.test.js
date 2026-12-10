import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { createUser } from './helpers/auth.js';
import { prisma, resetDatabase } from './helpers/db.js';
import { daysFromNow, insertEvent } from './helpers/events.js';

const app = createApp();
let user;
let auth;

const book = (eventId, body, authHeader = auth) =>
  request(app).post(`/api/events/${eventId}/book`).set('Authorization', authHeader).send(body);

const seatsLeft = async (eventId) =>
  (await prisma.event.findUnique({ where: { id: eventId } })).seatsAvailable;

beforeEach(async () => {
  await resetDatabase();
  ({ user, auth } = await createUser());
});
afterAll(() => prisma.$disconnect());

describe('POST /api/events/:id/book', () => {
  it('requires authentication', async () => {
    const event = await insertEvent();

    const res = await request(app).post(`/api/events/${event.id}/book`).send({ tickets: 1 });

    expect(res.status).toBe(401);
  });

  it('creates a confirmed booking and returns it with 201', async () => {
    const event = await insertEvent({ name: 'Indie Rock Night', ticketPrice: 49.99, seatsAvailable: 10 });

    const res = await book(event.id, { tickets: 3 });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      id: expect.any(Number),
      tickets: 3,
      unitPrice: 49.99,
      totalPrice: 149.97,
      status: 'confirmed',
      cancelledAt: null,
      event: { id: event.id, name: 'Indie Rock Night', code: event.code },
    });
    expect(new Date(res.body.bookedAt).getTime()).toBeLessThanOrEqual(Date.now());
  });

  it('stores the booking against the user and event', async () => {
    const event = await insertEvent({ ticketPrice: 100 });

    await book(event.id, { tickets: 2 });

    const stored = await prisma.booking.findFirst();
    expect(stored).toMatchObject({ userId: user.id, eventId: event.id, tickets: 2, status: 'confirmed' });
    expect(Number(stored.totalPrice)).toBe(200);
  });

  it('decreases the seats available by the number of tickets', async () => {
    const event = await insertEvent({ seatsAvailable: 10 });

    await book(event.id, { tickets: 4 });

    expect(await seatsLeft(event.id)).toBe(6);
  });

  it('allows booking every remaining seat', async () => {
    const event = await insertEvent({ seatsAvailable: 5 });

    const res = await book(event.id, { tickets: 5 });

    expect(res.status).toBe(201);
    expect(await seatsLeft(event.id)).toBe(0);
  });

  it('keeps the price paid even if the ticket price changes later', async () => {
    const event = await insertEvent({ ticketPrice: 100 });
    await book(event.id, { tickets: 2 });

    await prisma.event.update({ where: { id: event.id }, data: { ticketPrice: 999 } });

    const stored = await prisma.booking.findFirst();
    expect(Number(stored.unitPrice)).toBe(100);
    expect(Number(stored.totalPrice)).toBe(200);
  });

  describe('ticket count rules', () => {
    it.each([
      ['zero', { tickets: 0 }],
      ['negative', { tickets: -2 }],
      ['fractional', { tickets: 1.5 }],
      ['string', { tickets: '2' }],
      ['missing', {}],
      ['null', { tickets: null }],
    ])('rejects a %s ticket count with 400 and leaves seats unchanged', async (_case, body) => {
      const event = await insertEvent({ seatsAvailable: 10 });

      const res = await book(event.id, body);

      expect(res.status).toBe(400);
      expect(res.body.error.details).toContainEqual(expect.objectContaining({ field: 'tickets' }));
      expect(await seatsLeft(event.id)).toBe(10);
      expect(await prisma.booking.count()).toBe(0);
    });

    it('rejects more tickets than seats available with 409 and leaves seats unchanged', async () => {
      const event = await insertEvent({ seatsAvailable: 3 });

      const res = await book(event.id, { tickets: 4 });

      expect(res.status).toBe(409);
      expect(res.body.error.message).toBe('Only 3 seats are available');
      expect(await seatsLeft(event.id)).toBe(3);
      expect(await prisma.booking.count()).toBe(0);
    });

    it('uses a singular message when only one seat is left', async () => {
      const event = await insertEvent({ seatsAvailable: 1 });

      const res = await book(event.id, { tickets: 2 });

      expect(res.body.error.message).toBe('Only 1 seat is available');
    });

    it('rejects booking a sold-out event with 409', async () => {
      const event = await insertEvent({ seatsAvailable: 0 });

      const res = await book(event.id, { tickets: 1 });

      expect(res.status).toBe(409);
      expect(res.body.error.message).toBe('This event is sold out');
    });
  });

  it('rejects booking an event that has already started with 409', async () => {
    const event = await insertEvent({ startsAt: daysFromNow(-1).toISOString(), seatsAvailable: 10 });

    const res = await book(event.id, { tickets: 1 });

    expect(res.status).toBe(409);
    expect(res.body.error.message).toBe('This event has already started');
    expect(await seatsLeft(event.id)).toBe(10);
  });

  it('returns 404 for an unknown event', async () => {
    const res = await book(999999, { tickets: 1 });

    expect(res.status).toBe(404);
  });

  it('never oversells when many users book the last seats at the same time', async () => {
    const event = await insertEvent({ seatsAvailable: 3 });
    const buyers = await Promise.all(Array.from({ length: 6 }, () => createUser()));

    const responses = await Promise.all(buyers.map((buyer) => book(event.id, { tickets: 1 }, buyer.auth)));

    const statuses = responses.map((res) => res.status).sort();
    expect(statuses).toEqual([201, 201, 201, 409, 409, 409]);
    expect(await seatsLeft(event.id)).toBe(0);
    expect(await prisma.booking.count()).toBe(3);
  });
});
