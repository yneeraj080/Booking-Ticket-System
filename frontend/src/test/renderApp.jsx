import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { AppProviders } from '../App.jsx';
import { createQueryClient } from '../lib/queryClient.js';
import { AppRoutes } from '../routes.jsx';
import { saveSession } from '../utils/session.js';

export const userSession = {
  token: 'user-token',
  user: { id: 2, name: 'Asha Verma', email: 'asha@example.com', role: 'USER' },
};

export const adminSession = {
  token: 'admin-token',
  user: { id: 1, name: 'Aarav Mehta', email: 'admin@example.com', role: 'ADMIN' },
};

/**
 * Renders the whole app (providers + routes) at `route`, optionally logged in.
 * Pair with mockApi() so pages talk to a fake backend.
 */
export function renderApp({ route = '/', session } = {}) {
  if (session) saveSession(session);
  const queryClient = createQueryClient({ retry: false });
  const user = userEvent.setup();

  const utils = render(
    <AppProviders queryClient={queryClient}>
      <MemoryRouter initialEntries={[route]}>
        <AppRoutes />
      </MemoryRouter>
    </AppProviders>,
  );
  return { user, queryClient, ...utils };
}
