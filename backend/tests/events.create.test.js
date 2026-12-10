import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { createAdmin, createUser } from './helpers/auth.js';
import { prisma, resetDatabase } from './helpers/db.js';
import { buildEventPayload, daysFromNow } from './helpers/events.js';

const app = createApp();

beforeEach(resetDatabase);
afterAll(() => prisma.$disconnect());

describe('POST /api/events', () => {
  describe('authentication and authorisation', () => {
    it('rejects requests without a token with 401', async () => {
      const res = await request(app).post('/api/events').send(buildEventPayload());

      expect(res.status).toBe(401);
    });

    it('rejects an invalid token with 401', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', 'Bearer not-a-real-token')
        .send(buildEventPayload());

      expect(res.status).toBe(401);
    });

    it('rejects a token whose user no longer exists with 401', async () => {
      const { user, auth } = await createUser();
      await prisma.user.delete({ where: { id: user.id } });

      const res = await request(app)
        .post('/api/events')
        .set('Authorization', auth)
        .send(buildEventPayload());

      expect(res.status).toBe(401);
    });

    it('forbids regular users with 403', async () => {
      const { auth } = await createUser();

      const res = await request(app)
        .post('/api/events')
        .set('Authorization', auth)
        .send(buildEventPayload());

      expect(res.status).toBe(403);
      expect(await prisma.event.count()).toBe(0);
    });
  });

  describe('as an admin', () => {
    let auth;
    beforeEach(async () => {
      ({ auth } = await createAdmin());
    });

    it('creates the event and returns it with 201', async () => {
      const payload = buildEventPayload({ code: 'rock-2027' });

      const res = await request(app).post('/api/events').set('Authorization', auth).send(payload);

      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({
        id: expect.any(Number),
        code: 'ROCK-2027',
        name: payload.name,
        venue: payload.venue,
        category: 'concert',
        description: payload.description,
        startsAt: payload.startsAt,
        ticketPrice: 49.99,
        seatsAvailable: 100,
      });
      expect(await prisma.event.count()).toBe(1);
    });

    it('rejects a duplicate event code (case-insensitive) with 409', async () => {
      await request(app)
        .post('/api/events')
        .set('Authorization', auth)
        .send(buildEventPayload({ code: 'ROCK-2027' }));

      const res = await request(app)
        .post('/api/events')
        .set('Authorization', auth)
        .send(buildEventPayload({ code: 'rock-2027' }));

      expect(res.status).toBe(409);
      expect(res.body.error.message).toBe('An event with code ROCK-2027 already exists');
      expect(await prisma.event.count()).toBe(1);
    });

    it('rejects an event dated in the past with 400', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', auth)
        .send(buildEventPayload({ startsAt: daysFromNow(-1).toISOString() }));

      expect(res.status).toBe(400);
      expect(res.body.error.details).toContainEqual({
        field: 'startsAt',
        message: 'Event date must be in the future',
      });
    });

    it.each([
      ['code is missing', { code: undefined }],
      ['code has invalid characters', { code: 'bad code!' }],
      ['name is blank', { name: '  ' }],
      ['venue is missing', { venue: undefined }],
      ['category is unknown', { category: 'opera-ballet' }],
      ['startsAt is not a date', { startsAt: 'next friday' }],
      ['ticketPrice is negative', { ticketPrice: -5 }],
      ['ticketPrice has more than 2 decimals', { ticketPrice: 10.999 }],
      ['ticketPrice is a string', { ticketPrice: 'ten' }],
      ['seatsAvailable is negative', { seatsAvailable: -1 }],
      ['seatsAvailable is fractional', { seatsAvailable: 10.5 }],
    ])('rejects the event with 400 when %s', async (_case, overrides) => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', auth)
        .send(buildEventPayload(overrides));

      expect(res.status).toBe(400);
      expect(res.body.error.details.length).toBeGreaterThan(0);
      expect(await prisma.event.count()).toBe(0);
    });
  });
});
