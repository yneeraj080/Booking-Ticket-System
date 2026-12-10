import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { createAdmin, createUser } from './helpers/auth.js';
import { insertBooking } from './helpers/bookings.js';
import { prisma, resetDatabase } from './helpers/db.js';
import { daysFromNow, insertEvent } from './helpers/events.js';

const app = createApp();
let owner;

const cancel = (bookingId, auth = owner.auth) =>
  request(app).post(`/api/bookings/${bookingId}/cancel`).set('Authorization', auth).send();

const book = (eventId, tickets, auth = owner.auth) =>
  request(app).post(`/api/events/${eventId}/book`).set('Authorization', auth).send({ tickets });

const seatsLeft = async (eventId) =>
  (await prisma.event.findUnique({ where: { id: eventId } })).seatsAvailable;

const statusOf = async (bookingId) =>
  (await prisma.booking.findUnique({ where: { id: bookingId } })).status;

beforeEach(async () => {
  await resetDatabase();
  owner = await createUser();
});
afterAll(() => prisma.$disconnect());

describe('POST /api/bookings/:id/cancel', () => {
  it('requires authentication', async () => {
    const res = await request(app).post('/api/bookings/1/cancel');

    expect(res.status).toBe(401);
  });

  it('lets the owner cancel: marks it cancelled and returns the tickets to the event', async () => {
    const event = await insertEvent({ seatsAvailable: 10 });
    const { body: booking } = await book(event.id, 3);
    expect(await seatsLeft(event.id)).toBe(7);

    const res = await cancel(booking.id);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: booking.id, status: 'cancelled', cancellable: false });
    expect(res.body.cancelledAt).not.toBeNull();
    expect(await seatsLeft(event.id)).toBe(10);
  });

  it("forbids cancelling another user's booking with 403", async () => {
    const event = await insertEvent({ seatsAvailable: 10 });
    const { body: booking } = await book(event.id, 2);
    const intruder = await createUser();

    const res = await cancel(booking.id, intruder.auth);

    expect(res.status).toBe(403);
    expect(await statusOf(booking.id)).toBe('confirmed');
    expect(await seatsLeft(event.id)).toBe(8);
  });

  it('forbids even an admin from cancelling a booking they did not make', async () => {
    const event = await insertEvent();
    const { body: booking } = await book(event.id, 1);
    const admin = await createAdmin();

    const res = await cancel(booking.id, admin.auth);

    expect(res.status).toBe(403);
  });

  it('rejects cancelling after the event has started with 409', async () => {
    const event = await insertEvent({ startsAt: daysFromNow(-1).toISOString(), seatsAvailable: 5 });
    const booking = await insertBooking({ user: owner.user, event, tickets: 2 });

    const res = await cancel(booking.id);

    expect(res.status).toBe(409);
    expect(res.body.error.message).toBe('Bookings cannot be cancelled after the event has started');
    expect(await statusOf(booking.id)).toBe('confirmed');
    expect(await seatsLeft(event.id)).toBe(5);
  });

  it('rejects cancelling the same booking twice with 409', async () => {
    const event = await insertEvent({ seatsAvailable: 10 });
    const { body: booking } = await book(event.id, 4);
    await cancel(booking.id);

    const res = await cancel(booking.id);

    expect(res.status).toBe(409);
    expect(res.body.error.message).toBe('This booking is already cancelled');
    expect(await seatsLeft(event.id)).toBe(10);
  });

  it('returns the seats only once when two cancel requests race', async () => {
    const event = await insertEvent({ seatsAvailable: 10 });
    const { body: booking } = await book(event.id, 4);

    const responses = await Promise.all([cancel(booking.id), cancel(booking.id)]);

    expect(responses.map((res) => res.status).sort()).toEqual([200, 409]);
    expect(await seatsLeft(event.id)).toBe(10);
  });

  it('returns 404 for an unknown booking', async () => {
    const res = await cancel(999999);

    expect(res.status).toBe(404);
    expect(res.body.error.message).toBe('Booking not found');
  });

  it('returns 400 for a non-numeric booking id', async () => {
    const res = await cancel('abc');

    expect(res.status).toBe(400);
  });
});
