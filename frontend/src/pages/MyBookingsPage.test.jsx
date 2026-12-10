import { screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mockApi } from '../test/fetchMock.js';
import { buildBooking, buildEvent, hoursFromNow } from '../test/fixtures.js';
import { renderApp, userSession } from '../test/renderApp.jsx';

afterEach(() => vi.unstubAllGlobals());

const t20 = buildEvent({ name: 'City T20 League Final', venue: 'Wankhede Stadium, Mumbai', category: 'sports', ticketPrice: 1500 });
const hamlet = buildEvent({ name: 'Hamlet', category: 'theatre', ticketPrice: 650 });
const acoustic = buildEvent({ name: 'Acoustic Session', category: 'concert', startsAt: hoursFromNow(-30) });

const confirmed = buildBooking({ id: 11, event: t20, tickets: 2, totalPrice: 3000, bookedAt: '2026-12-10T06:00:00.000Z' });
const cancelled = buildBooking({ id: 12, event: hamlet, tickets: 1, totalPrice: 650, status: 'cancelled', cancellable: false, cancelledAt: hoursFromNow(-1) });
const alreadyStarted = buildBooking({ id: 13, event: acoustic, tickets: 2, cancellable: false });

const openMyBookings = () => renderApp({ route: '/bookings', session: userSession });

describe('MyBookingsPage', () => {
  it("lists the user's bookings with event, tickets, total, booking date and status", async () => {
    mockApi({ 'GET /bookings/me': [200, [confirmed, cancelled]] });
    openMyBookings();

    const booking = await screen.findByRole('article', { name: 'City T20 League Final' });
    expect(within(booking).getByText('Sports')).toBeInTheDocument();
    expect(within(booking).getByText('Confirmed')).toBeInTheDocument();
    expect(within(booking).getByText('Wankhede Stadium, Mumbai')).toBeInTheDocument();
    expect(within(booking).getByText('2 tickets')).toBeInTheDocument();
    expect(within(booking).getByText('₹3,000')).toBeInTheDocument();
    expect(within(booking).getByText('Booked on 10 Dec 2026')).toBeInTheDocument();
  });

  it('offers Cancel only on bookings that can still be cancelled', async () => {
    mockApi({ 'GET /bookings/me': [200, [confirmed, cancelled, alreadyStarted]] });
    openMyBookings();

    const active = await screen.findByRole('article', { name: 'City T20 League Final' });
    const gone = screen.getByRole('article', { name: 'Hamlet' });
    const past = screen.getByRole('article', { name: 'Acoustic Session' });

    expect(within(active).getByRole('button', { name: 'Cancel booking' })).toBeEnabled();
    expect(within(gone).getByText('Cancelled')).toBeInTheDocument();
    expect(within(gone).queryByRole('button')).not.toBeInTheDocument();
    expect(within(past).getByText('Event has started')).toBeInTheDocument();
    expect(within(past).queryByRole('button')).not.toBeInTheDocument();
  });

  it('asks for confirmation and does nothing when the user keeps the booking', async () => {
    const api = mockApi({ 'GET /bookings/me': [200, [confirmed]] });
    const { user } = openMyBookings();

    await user.click(await screen.findByRole('button', { name: 'Cancel booking' }));
    const dialog = screen.getByRole('alertdialog', { name: 'Cancel this booking?' });
    expect(dialog).toHaveTextContent('Your 2 tickets for City T20 League Final will be released.');

    await user.click(within(dialog).getByRole('button', { name: 'Keep booking' }));

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(api.requests.some((request) => request.method === 'POST')).toBe(false);
  });

  it('cancels after confirmation, confirms with a toast and refreshes the list', async () => {
    let cancelledYet = false;
    const api = mockApi({
      'GET /bookings/me': () => [200, [cancelledYet ? { ...confirmed, status: 'cancelled', cancellable: false } : confirmed]],
      'POST /bookings/11/cancel': () => {
        cancelledYet = true;
        return [200, { ...confirmed, status: 'cancelled', cancellable: false }];
      },
    });
    const { user } = openMyBookings();

    await user.click(await screen.findByRole('button', { name: 'Cancel booking' }));
    await user.click(screen.getByRole('button', { name: 'Yes, cancel' }));

    expect(await screen.findByText('Booking cancelled. 2 tickets released.')).toBeInTheDocument();
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    const booking = screen.getByRole('article', { name: 'City T20 League Final' });
    await waitFor(() => expect(within(booking).getByText('Cancelled')).toBeInTheDocument());
    expect(api.requests.filter((request) => request.path === '/bookings/me')).toHaveLength(2);
  });

  it('explains inside the dialog when the cancellation is refused', async () => {
    mockApi({
      'GET /bookings/me': [200, [confirmed]],
      'POST /bookings/11/cancel': [409, { error: { message: 'Bookings cannot be cancelled after the event has started' } }],
    });
    const { user } = openMyBookings();

    await user.click(await screen.findByRole('button', { name: 'Cancel booking' }));
    await user.click(screen.getByRole('button', { name: 'Yes, cancel' }));

    const dialog = screen.getByRole('alertdialog');
    expect(await within(dialog).findByRole('alert')).toHaveTextContent('cannot be cancelled after the event has started');
  });

  it('shows an empty state that leads back to the events', async () => {
    mockApi({ 'GET /bookings/me': [200, []], 'GET /events': [200, []] });
    const { user } = openMyBookings();

    expect(await screen.findByText("You haven't booked anything yet")).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Browse events' }));

    expect(await screen.findByRole('heading', { name: 'Upcoming events' })).toBeInTheDocument();
  });

  it('shows an error if bookings cannot be loaded', async () => {
    mockApi({ 'GET /bookings/me': [500, { error: { message: 'Internal server error' } }] });
    openMyBookings();

    expect(await screen.findByRole('alert')).toHaveTextContent('Internal server error');
  });
});
