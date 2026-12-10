import { screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mockApi } from '../../test/fetchMock.js';
import { buildBooking, buildEvent } from '../../test/fixtures.js';
import { renderApp, userSession } from '../../test/renderApp.jsx';

afterEach(() => vi.unstubAllGlobals());

const t20 = buildEvent({
  id: 3,
  name: 'City T20 League Final',
  venue: 'Wankhede Stadium, Mumbai',
  category: 'sports',
  ticketPrice: 1500,
  seatsAvailable: 5,
});

/** Opens the events page and the booking modal for the T20 final. */
async function openBookingModal(routes = {}) {
  const api = mockApi({ 'GET /events': [200, [t20]], ...routes });
  const { user } = renderApp({ route: '/', session: userSession });
  const card = await screen.findByRole('article', { name: 'City T20 League Final' });
  await user.click(within(card).getByRole('button', { name: 'Book tickets' }));
  return { api, user, dialog: screen.getByRole('dialog', { name: 'Book tickets' }) };
}

describe('BookingModal', () => {
  it('shows the event, starts at one ticket and moves focus into the dialog', async () => {
    const { dialog } = await openBookingModal();

    expect(within(dialog).getByText('City T20 League Final')).toBeInTheDocument();
    expect(within(dialog).getByText(/Wankhede Stadium, Mumbai/)).toBeInTheDocument();
    expect(within(dialog).getByLabelText('Number of tickets')).toHaveValue(1);
    expect(within(dialog).getByText('5 seats available')).toBeInTheDocument();
    expect(within(dialog).getByLabelText('Total price')).toHaveTextContent('₹1,500');
    expect(dialog).toContainElement(document.activeElement);
  });

  it('lets the user choose between 1 and the seats available, updating the total', async () => {
    const { dialog, user } = await openBookingModal();
    const more = within(dialog).getByRole('button', { name: 'Add a ticket' });
    const fewer = within(dialog).getByRole('button', { name: 'Remove a ticket' });

    expect(fewer).toBeDisabled();
    await user.click(more);
    expect(within(dialog).getByText('₹1,500 × 2 tickets')).toBeInTheDocument();
    expect(within(dialog).getByLabelText('Total price')).toHaveTextContent('₹3,000');

    for (let i = 0; i < 5; i += 1) await user.click(more);
    expect(within(dialog).getByLabelText('Number of tickets')).toHaveValue(5);
    expect(more).toBeDisabled();
  });

  it('clamps a typed quantity to the seats available', async () => {
    const { dialog, user } = await openBookingModal();
    const quantity = within(dialog).getByLabelText('Number of tickets');

    await user.clear(quantity);
    await user.type(quantity, '99');
    await user.tab();

    expect(quantity).toHaveValue(5);
  });

  it('books the tickets, closes, confirms with a toast and refreshes the events', async () => {
    const { api, dialog, user } = await openBookingModal({
      'POST /events/3/book': [201, buildBooking({ tickets: 2, event: t20 })],
    });

    await user.click(within(dialog).getByRole('button', { name: 'Add a ticket' }));
    await user.click(within(dialog).getByRole('button', { name: 'Confirm booking' }));

    expect(await screen.findByText('Booking confirmed! 2 tickets for City T20 League Final')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(api.requests.find((r) => r.method === 'POST').body).toEqual({ tickets: 2 });
    await waitFor(() => expect(api.requests.filter((r) => r.path === '/events')).toHaveLength(2));
  });

  it('shows why a booking was rejected and keeps the dialog open', async () => {
    const { api, dialog, user } = await openBookingModal({
      'POST /events/3/book': [409, { error: { message: 'Only 3 seats are available' } }],
    });

    for (let i = 0; i < 3; i += 1) await user.click(within(dialog).getByRole('button', { name: 'Add a ticket' }));
    await user.click(within(dialog).getByRole('button', { name: 'Confirm booking' }));

    expect(await within(dialog).findByRole('alert')).toHaveTextContent('Only 3 seats are available');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    // Seats changed under us, so the list is refreshed.
    await waitFor(() => expect(api.requests.filter((r) => r.path === '/events')).toHaveLength(2));
  });

  it('closes with Escape or the Cancel button without booking', async () => {
    const { api, dialog, user } = await openBookingModal();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.click(within(screen.getByRole('article', { name: 'City T20 League Final' })).getByRole('button', { name: 'Book tickets' }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    expect(api.requests.some((r) => r.method === 'POST')).toBe(false);
    expect(dialog).not.toBeInTheDocument();
  });
});
