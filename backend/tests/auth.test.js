import jwt from 'jsonwebtoken';
import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { prisma, resetDatabase } from './helpers/db.js';

const app = createApp();

const validUser = {
  name: 'Asha Verma',
  email: 'asha@example.com',
  password: 'S3cure-pass',
};

beforeEach(resetDatabase);
afterAll(() => prisma.$disconnect());

describe('POST /api/auth/register', () => {
  it('creates a user and returns a token plus the public profile', async () => {
    const res = await request(app).post('/api/auth/register').send(validUser);

    expect(res.status).toBe(201);
    expect(res.body.user).toEqual({
      id: expect.any(Number),
      name: 'Asha Verma',
      email: 'asha@example.com',
      role: 'USER',
    });
    expect(res.body.user).not.toHaveProperty('passwordHash');

    const payload = jwt.verify(res.body.token, 'test-secret');
    expect(payload.sub).toBe(String(res.body.user.id));
    expect(payload.role).toBe('USER');
  });

  it('stores the password hashed, never in plain text', async () => {
    await request(app).post('/api/auth/register').send(validUser);

    const stored = await prisma.user.findUnique({ where: { email: validUser.email } });
    expect(stored.passwordHash).toBeDefined();
    expect(stored.passwordHash).not.toBe(validUser.password);
  });

  it('normalises the email to lowercase and trims whitespace', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...validUser, email: '  Asha@Example.COM ' });

    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe('asha@example.com');
  });

  it('always creates regular users, even if the client asks for ADMIN', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...validUser, role: 'ADMIN' });

    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe('USER');
  });

  it('rejects an email that is already registered with 409', async () => {
    await request(app).post('/api/auth/register').send(validUser);

    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...validUser, email: 'ASHA@example.com' });

    expect(res.status).toBe(409);
    expect(res.body.error.message).toMatch(/already registered/i);
  });

  it.each([
    ['name is missing', { ...validUser, name: undefined }],
    ['name is blank', { ...validUser, name: '   ' }],
    ['email is invalid', { ...validUser, email: 'not-an-email' }],
    ['password is shorter than 8 characters', { ...validUser, password: 'short' }],
  ])('rejects the request with 400 when %s', async (_case, body) => {
    const res = await request(app).post('/api/auth/register').send(body);

    expect(res.status).toBe(400);
    expect(res.body.error.message).toMatch(/validation failed/i);
    expect(res.body.error.details.length).toBeGreaterThan(0);
    expect(await prisma.user.count()).toBe(0);
  });
});
