import { screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { THEME_STORAGE_KEY } from '../context/ThemeContext.jsx';
import { mockApi } from '../test/fetchMock.js';
import { renderApp, userSession } from '../test/renderApp.jsx';

afterEach(() => {
  vi.unstubAllGlobals();
  document.documentElement.classList.remove('dark');
});

const isDark = () => document.documentElement.classList.contains('dark');

describe('ThemeToggle', () => {
  it('switches between light and dark and remembers the choice', async () => {
    mockApi({ 'GET /events': [200, []] });
    const { user } = renderApp({ route: '/', session: userSession });

    const toggle = await screen.findByRole('button', { name: 'Switch to dark theme' });
    expect(isDark()).toBe(false);

    await user.click(toggle);
    expect(isDark()).toBe(true);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');

    await user.click(screen.getByRole('button', { name: 'Switch to light theme' }));
    expect(isDark()).toBe(false);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
  });

  it.each([
    ['login', '/login'],
    ['create account', '/register'],
  ])('is also available on the %s page', async (_page, route) => {
    mockApi({});
    const { user } = renderApp({ route });

    await user.click(screen.getByRole('button', { name: 'Switch to dark theme' }));

    expect(isDark()).toBe(true);
    expect(screen.getByRole('button', { name: 'Switch to light theme' })).toBeInTheDocument();
  });

  it('starts in the saved theme', async () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    mockApi({ 'GET /events': [200, []] });
    renderApp({ route: '/', session: userSession });

    expect(await screen.findByRole('button', { name: 'Switch to light theme' })).toBeInTheDocument();
    expect(isDark()).toBe(true);
  });

  it("follows the system's dark preference when nothing is saved", async () => {
    vi.stubGlobal('matchMedia', (query) => ({ matches: query === '(prefers-color-scheme: dark)' }));
    mockApi({ 'GET /events': [200, []] });
    renderApp({ route: '/', session: userSession });

    expect(await screen.findByRole('button', { name: 'Switch to light theme' })).toBeInTheDocument();
    expect(isDark()).toBe(true);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
  });
});
