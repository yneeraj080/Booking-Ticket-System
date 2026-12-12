import bcrypt from 'bcryptjs';
import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { createUser } from './helpers/auth.js';
import { prisma, resetDatabase } from './helpers/db.js';

const app = createApp();

const tinyPng =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';

beforeEach(resetDatabase);
afterAll(() => prisma.$disconnect());

describe('PATCH /api/users/me', () => {
  it('requires authentication', async () => {
    const res = await request(app).patch('/api/users/me').send({ name: 'New Name' });

    expect(res.status).toBe(401);
  });

  it("updates the caller's name, email and phone and returns the public profile", async () => {
    const { user, auth } = await createUser();

    const res = await request(app)
      .patch('/api/users/me')
      .set('Authorization', auth)
      .send({ name: '  Asha Verma ', email: 'ASHA.NEW@example.com', phone: '+91 98765-43210' });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      id: user.id,
      name: 'Asha Verma',
      email: 'asha.new@example.com',
      phone: '+91 98765-43210',
      avatarUrl: null,
      role: 'USER',
    });
    const stored = await prisma.user.findUnique({ where: { id: user.id } });
    expect(stored.email).toBe('asha.new@example.com');
  });

  it('saves and removes a profile photo', async () => {
    const { user, auth } = await createUser();

    const saved = await request(app).patch('/api/users/me').set('Authorization', auth).send({ avatarUrl: tinyPng });
    expect(saved.status).toBe(200);
    expect(saved.body.avatarUrl).toBe(tinyPng);

    const removed = await request(app).patch('/api/users/me').set('Authorization', auth).send({ avatarUrl: null });
    expect(removed.status).toBe(200);
    expect(removed.body.avatarUrl).toBeNull();
    expect((await prisma.user.findUnique({ where: { id: user.id } })).avatarUrl).toBeNull();
  });

  it('clears the phone number when it is sent empty', async () => {
    const { auth } = await createUser();
    await request(app).patch('/api/users/me').set('Authorization', auth).send({ phone: '9876543210' });

    const res = await request(app).patch('/api/users/me').set('Authorization', auth).send({ phone: '' });

    expect(res.status).toBe(200);
    expect(res.body.phone).toBeNull();
  });

  it('ignores attempts to change the role', async () => {
    const { auth } = await createUser();

    const res = await request(app)
      .patch('/api/users/me')
      .set('Authorization', auth)
      .send({ name: 'Sneaky', role: 'ADMIN' });

    expect(res.status).toBe(200);
    expect(res.body.role).toBe('USER');
  });

  it('allows keeping the same email', async () => {
    const { user, auth } = await createUser();

    const res = await request(app).patch('/api/users/me').set('Authorization', auth).send({ email: user.email });

    expect(res.status).toBe(200);
  });

  it("rejects an email that belongs to another account with 409", async () => {
    const other = await createUser();
    const { auth } = await createUser();

    const res = await request(app)
      .patch('/api/users/me')
      .set('Authorization', auth)
      .send({ email: other.user.email.toUpperCase() });

    expect(res.status).toBe(409);
    expect(res.body.error.message).toMatch(/already registered/i);
  });

  it.each([
    ['the body is empty', {}],
    ['the name is blank', { name: '  ' }],
    ['the email is invalid', { email: 'nope' }],
    ['the phone has letters', { phone: 'call me' }],
    ['the photo is not an image data URL', { avatarUrl: 'https://example.com/me.png' }],
    ['the photo is too large', { avatarUrl: `data:image/png;base64,${'A'.repeat(700_000)}` }],
  ])('rejects the request with 400 when %s', async (_case, body) => {
    const { user, auth } = await createUser({ name: 'Unchanged' });

    const res = await request(app).patch('/api/users/me').set('Authorization', auth).send(body);

    expect(res.status).toBe(400);
    expect((await prisma.user.findUnique({ where: { id: user.id } })).name).toBe('Unchanged');
  });
});

describe('PUT /api/users/me/password', () => {
  const currentPassword = 'Old-pass1';

  it('requires authentication', async () => {
    const res = await request(app)
      .put('/api/users/me/password')
      .send({ currentPassword, newPassword: 'N3w-pass!' });

    expect(res.status).toBe(401);
  });

  it('changes the password so only the new one logs in', async () => {
    const { user, auth } = await createUser({ password: currentPassword });

    const res = await request(app)
      .put('/api/users/me/password')
      .set('Authorization', auth)
      .send({ currentPassword, newPassword: 'N3w-pass!' });

    expect(res.status).toBe(204);
    const oldLogin = await request(app).post('/api/auth/login').send({ email: user.email, password: currentPassword });
    const newLogin = await request(app).post('/api/auth/login').send({ email: user.email, password: 'N3w-pass!' });
    expect(oldLogin.status).toBe(401);
    expect(newLogin.status).toBe(200);
  });

  it('rejects a wrong current password with 400 on that field, keeping the old password', async () => {
    const { user, auth } = await createUser({ password: currentPassword });

    const res = await request(app)
      .put('/api/users/me/password')
      .set('Authorization', auth)
      .send({ currentPassword: 'Wrong-pass1', newPassword: 'N3w-pass!' });

    expect(res.status).toBe(400);
    expect(res.body.error.details).toEqual([{ field: 'currentPassword', message: 'Current password is incorrect' }]);
    const stored = await prisma.user.findUnique({ where: { id: user.id } });
    expect(await bcrypt.compare(currentPassword, stored.passwordHash)).toBe(true);
  });

  it.each([
    ['too short', 'N3w-p'],
    ['missing an uppercase letter', 'n3w-pass!'],
    ['missing a lowercase letter', 'N3W-PASS!'],
    ['missing a number', 'New-pass!'],
    ['missing a symbol', 'N3wpass12'],
    ['the same as the current one', currentPassword],
  ])('rejects a new password that is %s', async (_case, newPassword) => {
    const { auth } = await createUser({ password: currentPassword });

    const res = await request(app)
      .put('/api/users/me/password')
      .set('Authorization', auth)
      .send({ currentPassword, newPassword });

    expect(res.status).toBe(400);
    expect(res.body.error.details[0].field).toBe('newPassword');
  });
});
