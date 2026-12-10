import { screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mockApi } from '../test/fetchMock.js';
import { adminSession, renderApp, userSession } from '../test/renderApp.jsx';
import { getSession } from '../utils/session.js';

afterEach(() => vi.unstubAllGlobals());

describe('route guards', () => {
  it('sends logged-out visitors to the login page', async () => {
    mockApi({});
    renderApp({ route: '/bookings' });

    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
  });

  it('sends logged-in users away from the login page', async () => {
    mockApi({ 'GET /events': [200, []] });
    renderApp({ route: '/login', session: userSession });

    expect(await screen.findByRole('heading', { name: 'Upcoming events' })).toBeInTheDocument();
  });

  it('keeps regular users out of the admin area', async () => {
    mockApi({ 'GET /events': [200, []] });
    renderApp({ route: '/admin', session: userSession });

    expect(await screen.findByRole('heading', { name: 'Upcoming events' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Manage events' })).not.toBeInTheDocument();
  });

  it('shows a not-found page for unknown URLs', async () => {
    mockApi({});
    renderApp({ route: '/nowhere', session: userSession });

    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });
});

describe('LoginPage', () => {
  it('logs in, saves the session and opens the events page', async () => {
    const api = mockApi({
      'POST /auth/login': [200, { token: 'new-token', user: userSession.user }],
      'GET /events': [200, []],
    });
    const { user } = renderApp({ route: '/login' });

    await user.type(screen.getByLabelText('Email'), 'asha@example.com');
    await user.type(screen.getByLabelText('Password'), 'S3cure-pass');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByRole('heading', { name: 'Upcoming events' })).toBeInTheDocument();
    expect(api.requests[0].body).toEqual({ email: 'asha@example.com', password: 'S3cure-pass' });
    expect(getSession()).toEqual({ token: 'new-token', user: userSession.user });
  });

  it('returns to the page the user originally asked for', async () => {
    mockApi({
      'POST /auth/login': [200, { token: 't', user: userSession.user }],
      'GET /bookings/me': [200, []],
    });
    const { user } = renderApp({ route: '/bookings' });

    await user.type(await screen.findByLabelText('Email'), 'asha@example.com');
    await user.type(screen.getByLabelText('Password'), 'S3cure-pass');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByRole('heading', { name: 'My bookings' })).toBeInTheDocument();
  });

  it('shows the error from the API when the credentials are wrong', async () => {
    mockApi({ 'POST /auth/login': [401, { error: { message: 'Invalid email or password' } }] });
    const { user } = renderApp({ route: '/login' });

    await user.type(screen.getByLabelText('Email'), 'asha@example.com');
    await user.type(screen.getByLabelText('Password'), 'wrong-password');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');
    expect(getSession()).toBeNull();
  });

  it('links to the registration page', async () => {
    mockApi({});
    const { user } = renderApp({ route: '/login' });

    await user.click(screen.getByRole('link', { name: 'Create an account' }));

    expect(screen.getByRole('heading', { name: 'Create your account' })).toBeInTheDocument();
  });
});

describe('RegisterPage', () => {
  const fillForm = async (user) => {
    await user.type(screen.getByLabelText('Full name'), 'Asha Verma');
    await user.type(screen.getByLabelText('Email'), 'asha@example.com');
    await user.type(screen.getByLabelText('Password'), 'S3cure-pass');
    await user.click(screen.getByRole('button', { name: 'Create account' }));
  };

  it('creates the account and logs the user straight in', async () => {
    const api = mockApi({
      'POST /auth/register': [201, { token: 'fresh', user: userSession.user }],
      'GET /events': [200, []],
    });
    const { user } = renderApp({ route: '/register' });

    await fillForm(user);

    expect(await screen.findByRole('heading', { name: 'Upcoming events' })).toBeInTheDocument();
    expect(api.requests[0].body).toEqual({
      name: 'Asha Verma',
      email: 'asha@example.com',
      password: 'S3cure-pass',
    });
    expect(getSession().token).toBe('fresh');
  });

  it('shows each validation error next to its field', async () => {
    mockApi({
      'POST /auth/register': [
        400,
        {
          error: {
            message: 'Validation failed',
            details: [{ field: 'password', message: 'Password must be at least 8 characters' }],
          },
        },
      ],
    });
    const { user } = renderApp({ route: '/register' });

    await fillForm(user);

    const password = screen.getByLabelText('Password');
    expect(await screen.findByText('Password must be at least 8 characters')).toBeInTheDocument();
    expect(password).toHaveAttribute('aria-invalid', 'true');
    expect(password).toHaveAccessibleDescription(/at least 8 characters/);
  });

  it('shows a conflict (email taken) under the email field', async () => {
    mockApi({ 'POST /auth/register': [409, { error: { message: 'Email is already registered' } }] });
    const { user } = renderApp({ route: '/register' });

    await fillForm(user);

    expect(await screen.findByText('Email is already registered')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true');
  });
});

describe('Navbar', () => {
  it("shows the user's name and role, without an Admin link for regular users", async () => {
    mockApi({ 'GET /events': [200, []] });
    renderApp({ route: '/', session: userSession });

    const nav = await screen.findByRole('banner');
    expect(within(nav).getByText('Asha Verma')).toBeInTheDocument();
    expect(within(nav).getByText('USER')).toBeInTheDocument();
    expect(within(nav).queryByRole('link', { name: 'Admin' })).not.toBeInTheDocument();
  });

  it('shows the Admin link to admins', async () => {
    mockApi({ 'GET /events': [200, []] });
    renderApp({ route: '/', session: adminSession });

    const nav = await screen.findByRole('banner');
    expect(within(nav).getAllByRole('link', { name: 'Admin' }).length).toBeGreaterThan(0);
  });

  it('logs out: clears the session and returns to the login page', async () => {
    mockApi({ 'GET /events': [200, []] });
    const { user } = renderApp({ route: '/', session: userSession });

    await user.click((await screen.findAllByRole('button', { name: 'Logout' }))[0]);

    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
    expect(getSession()).toBeNull();
  });
});
