import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { createUser } from './helpers/auth.js';
import { insertBooking } from './helpers/bookings.js';
import { prisma, resetDatabase } from './helpers/db.js';
import { daysFromNow, insertEvent } from './helpers/events.js';

const app = createApp();
let me;
let someoneElse;

const myBookings = (auth = me.auth) => request(app).get('/api/bookings/me').set('Authorization', auth);

beforeEach(async () => {
  await resetDatabase();
  me = await createUser();
  someoneElse = await createUser();
});
afterAll(() => prisma.$disconnect());

describe('GET /api/bookings/me', () => {
  it('requires authentication', async () => {
    const res = await request(app).get('/api/bookings/me');

    expect(res.status).toBe(401);
  });

  it("returns only the logged-in user's bookings, newest first, with event details", async () => {
    const concert = await insertEvent({ name: 'Concert', ticketPrice: 100 });
    const play = await insertEvent({ name: 'Play', ticketPrice: 250 });
    await insertBooking({ user: me.user, event: concert, tickets: 2, bookedAt: daysFromNow(-2) });
    await insertBooking({ user: me.user, event: play, tickets: 1, bookedAt: daysFromNow(-1) });
    await insertBooking({ user: someoneElse.user, event: concert, tickets: 4 });

    const res = await myBookings();

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body[0]).toMatchObject({
      tickets: 1,
      totalPrice: 250,
      status: 'confirmed',
      event: { id: play.id, name: 'Play', venue: play.venue },
    });
    expect(res.body[1]).toMatchObject({ tickets: 2, totalPrice: 200, event: { name: 'Concert' } });
  });

  it('includes cancelled bookings', async () => {
    const event = await insertEvent();
    await insertBooking({ user: me.user, event, status: 'cancelled' });

    const res = await myBookings();

    expect(res.body[0].status).toBe('cancelled');
    expect(res.body[0].cancelledAt).not.toBeNull();
  });

  it('flags which bookings can still be cancelled', async () => {
    const upcoming = await insertEvent({ name: 'Upcoming' });
    const started = await insertEvent({ name: 'Started', startsAt: daysFromNow(-1).toISOString() });
    await insertBooking({ user: me.user, event: upcoming, bookedAt: daysFromNow(-3) });
    await insertBooking({ user: me.user, event: started, bookedAt: daysFromNow(-2) });
    await insertBooking({ user: me.user, event: upcoming, status: 'cancelled', bookedAt: daysFromNow(-1) });

    const res = await myBookings();

    const flags = res.body.map((booking) => [booking.event.name, booking.status, booking.cancellable]);
    expect(flags).toEqual([
      ['Upcoming', 'cancelled', false],
      ['Started', 'confirmed', false],
      ['Upcoming', 'confirmed', true],
    ]);
  });

  it('returns an empty list when the user has no bookings', async () => {
    const res = await myBookings();

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});
