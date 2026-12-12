import { fireEvent, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mockApi } from '../test/fetchMock.js';
import { renderApp, userSession } from '../test/renderApp.jsx';
import { toAvatarDataUrl } from '../utils/image.js';
import { getSession } from '../utils/session.js';

vi.mock('../utils/image.js', async (importOriginal) => ({
  ...(await importOriginal()),
  toAvatarDataUrl: vi.fn(),
}));

const resizedPhoto = 'data:image/jpeg;base64,/9j/resized';

beforeEach(() => vi.mocked(toAvatarDataUrl).mockResolvedValue(resizedPhoto));
afterEach(() => vi.unstubAllGlobals());

const openProfile = (routes = {}, session = userSession) => {
  const api = mockApi(routes);
  return { api, ...renderApp({ route: '/profile', session }) };
};

const card = (name) => screen.getByRole('region', { name });

describe('ProfilePage: photo', () => {
  it("shows the user's initials when they have no photo", async () => {
    openProfile();

    expect(await screen.findByRole('img', { name: 'Profile photo' })).toHaveTextContent('AV');
    expect(screen.getByRole('button', { name: 'Upload photo' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Remove photo' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'View profile photo' })).not.toBeInTheDocument();
  });

  it('opens the photo large when it is clicked, and closes it with Escape', async () => {
    const withPhoto = { ...userSession, user: { ...userSession.user, avatarUrl: resizedPhoto } };
    const { user } = openProfile({}, withPhoto);

    await user.click(await screen.findByRole('button', { name: 'View profile photo' }));

    const dialog = screen.getByRole('dialog', { name: 'Profile photo' });
    expect(within(dialog).getByRole('img', { name: 'Profile photo of Asha Verma' })).toHaveAttribute('src', resizedPhoto);

    await user.keyboard('{Escape}');

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'View profile photo' })).toHaveFocus();
  });

  it('uploads a resized photo and shows it straight away', async () => {
    const { api, user } = openProfile({
      'PATCH /users/me': ({ body }) => [200, { ...userSession.user, avatarUrl: body.avatarUrl }],
    });
    const file = new File(['png-bytes'], 'me.png', { type: 'image/png' });

    await user.upload(screen.getByLabelText('Choose a profile photo'), file);

    expect(await screen.findByText('Profile photo updated')).toBeInTheDocument();
    expect(toAvatarDataUrl).toHaveBeenCalledWith(file);
    expect(api.requests[0].body).toEqual({ avatarUrl: resizedPhoto });
    expect(within(card('Profile photo')).getByRole('img', { name: 'Profile photo' })).toHaveAttribute('src', resizedPhoto);
    expect(getSession().user.avatarUrl).toBe(resizedPhoto);
  });

  it('rejects a file that is not an image without calling the API', async () => {
    const { api } = openProfile();

    fireEvent.change(screen.getByLabelText('Choose a profile photo'), {
      target: { files: [new File(['%PDF'], 'cv.pdf', { type: 'application/pdf' })] },
    });

    expect(await screen.findByRole('alert')).toHaveTextContent('Choose a PNG, JPEG, WebP or GIF image.');
    expect(api.requests).toHaveLength(0);
  });

  it('rejects an image larger than 5 MB', async () => {
    const { api, user } = openProfile();
    const big = new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'big.png', { type: 'image/png' });

    await user.upload(screen.getByLabelText('Choose a profile photo'), big);

    expect(await screen.findByRole('alert')).toHaveTextContent('smaller than 5 MB');
    expect(api.requests).toHaveLength(0);
  });

  it('removes the current photo', async () => {
    const withPhoto = { ...userSession, user: { ...userSession.user, avatarUrl: resizedPhoto } };
    const { api, user } = openProfile(
      { 'PATCH /users/me': [200, { ...userSession.user, avatarUrl: null }] },
      withPhoto,
    );

    await user.click(await screen.findByRole('button', { name: 'Remove photo' }));

    expect(await screen.findByText('Profile photo removed')).toBeInTheDocument();
    expect(api.requests[0].body).toEqual({ avatarUrl: null });
    expect(screen.getByRole('button', { name: 'Upload photo' })).toBeInTheDocument();
  });
});

describe('ProfilePage: personal details', () => {
  it('starts with the current details and Save disabled until something changes', async () => {
    openProfile();

    expect(await screen.findByLabelText('Full name')).toHaveValue('Asha Verma');
    expect(screen.getByLabelText('Email')).toHaveValue('asha@example.com');
    expect(screen.getByLabelText('Phone (optional)')).toHaveValue('');
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeDisabled();
  });

  it('saves the details and updates the name shown in the navbar', async () => {
    const updated = { ...userSession.user, name: 'Asha V.', phone: '+91 98765 43210' };
    const { api, user } = openProfile({ 'PATCH /users/me': [200, updated] });

    const name = await screen.findByLabelText('Full name');
    await user.clear(name);
    await user.type(name, 'Asha V.');
    await user.type(screen.getByLabelText('Phone (optional)'), '+91 98765 43210');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByText('Profile updated')).toBeInTheDocument();
    expect(api.requests[0].body).toEqual({ name: 'Asha V.', email: 'asha@example.com', phone: '+91 98765 43210' });
    expect(within(screen.getByRole('banner')).getAllByText('Asha V.').length).toBeGreaterThan(0);
    expect(getSession().user).toEqual(updated);
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeDisabled();
  });

  it('shows "email already registered" under the email field', async () => {
    const { user } = openProfile({ 'PATCH /users/me': [409, { error: { message: 'Email is already registered' } }] });

    const email = await screen.findByLabelText('Email');
    await user.clear(email);
    await user.type(email, 'taken@example.com');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByText('Email is already registered')).toBeInTheDocument();
    expect(email).toHaveAttribute('aria-invalid', 'true');
  });
});

describe('ProfilePage: change password', () => {
  const fillPasswords = async (user, { current = 'Old-pass1', next = 'N3w-pass!', confirm = next } = {}) => {
    if (current) await user.type(await screen.findByLabelText('Current password'), current);
    await user.type(screen.getByLabelText('New password'), next);
    await user.type(screen.getByLabelText('Confirm new password'), confirm);
    await user.click(screen.getByRole('button', { name: 'Update password' }));
  };

  it('changes the password and clears the form', async () => {
    const { api, user } = openProfile({ 'PUT /users/me/password': [204, null] });

    await fillPasswords(user);

    expect(await screen.findByText('Password changed')).toBeInTheDocument();
    expect(api.requests[0].body).toEqual({ currentPassword: 'Old-pass1', newPassword: 'N3w-pass!' });
    expect(screen.getByLabelText('Current password')).toHaveValue('');
    expect(screen.getByLabelText('New password')).toHaveValue('');
  });

  it('checks the new password locally before calling the API', async () => {
    const { api, user } = openProfile();

    await fillPasswords(user, { current: '', next: 'weakpass', confirm: 'different' });

    expect(screen.getByLabelText('Current password')).toHaveAccessibleDescription('Enter your current password');
    expect(screen.getByLabelText('New password')).toHaveAccessibleDescription(/uppercase letter, a number and a symbol/);
    expect(screen.getByLabelText('Confirm new password')).toHaveAccessibleDescription('Passwords do not match');
    expect(api.requests).toHaveLength(0);
  });

  it('shows a wrong current password under that field and stays logged in', async () => {
    const { user } = openProfile({
      'PUT /users/me/password': [
        400,
        {
          error: {
            message: 'Validation failed',
            details: [{ field: 'currentPassword', message: 'Current password is incorrect' }],
          },
        },
      ],
    });

    await fillPasswords(user);

    expect(await screen.findByText('Current password is incorrect')).toBeInTheDocument();
    expect(screen.getByLabelText('Current password')).toHaveAttribute('aria-invalid', 'true');
    expect(getSession()).not.toBeNull();
  });
});
