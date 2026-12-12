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

const openMyBookings = (route = '/bookings') => renderApp({ route, session: userSession });
const tab = (name) => screen.getByRole('tab', { name: new RegExp(`^${name}`) });
const panel = () => screen.getByRole('tabpanel');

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

  it('splits bookings into Upcoming, Past and Cancelled sections with counts', async () => {
    mockApi({ 'GET /bookings/me': [200, [confirmed, cancelled, alreadyStarted]] });
    const { user } = openMyBookings();

    const active = await screen.findByRole('article', { name: 'City T20 League Final' });
    expect(tab('Upcoming')).toHaveAttribute('aria-selected', 'true');
    expect(tab('Upcoming')).toHaveTextContent('Upcoming1');
    expect(tab('Past')).toHaveTextContent('Past1');
    expect(tab('Cancelled')).toHaveTextContent('Cancelled1');
    expect(within(panel()).getAllByRole('article')).toHaveLength(1);
    expect(within(active).getByRole('button', { name: 'Cancel booking' })).toBeEnabled();

    await user.click(tab('Past'));
    const past = within(panel()).getByRole('article', { name: 'Acoustic Session' });
    expect(within(past).getByText('Event has started')).toBeInTheDocument();
    expect(within(past).queryByRole('button')).not.toBeInTheDocument();

    await user.click(tab('Cancelled'));
    const gone = within(panel()).getByRole('article', { name: 'Hamlet' });
    expect(within(gone).getByText('Cancelled')).toBeInTheDocument();
    expect(within(gone).getByText(/^Cancelled on \d{1,2} \w{3} \d{4}$/)).toBeInTheDocument();
    expect(within(gone).queryByRole('button')).not.toBeInTheDocument();
    expect(within(panel()).getAllByRole('article')).toHaveLength(1);
  });

  it('opens the section named in the URL and keeps the chosen section there', async () => {
    mockApi({ 'GET /bookings/me': [200, [confirmed, cancelled]] });
    const { user } = openMyBookings('/bookings?tab=cancelled');

    expect(await screen.findByRole('article', { name: 'Hamlet' })).toBeInTheDocument();
    expect(tab('Cancelled')).toHaveAttribute('aria-selected', 'true');
    expect(panel()).toHaveAccessibleName(/^Cancelled/);

    await user.click(tab('Upcoming'));
    expect(within(panel()).getByRole('article', { name: 'City T20 League Final' })).toBeInTheDocument();
  });

  it('moves between sections with the arrow keys', async () => {
    mockApi({ 'GET /bookings/me': [200, [confirmed, cancelled, alreadyStarted]] });
    const { user } = openMyBookings();

    await screen.findByRole('article', { name: 'City T20 League Final' });
    tab('Upcoming').focus();
    await user.keyboard('{ArrowRight}');
    expect(tab('Past')).toHaveFocus();
    expect(tab('Past')).toHaveAttribute('aria-selected', 'true');

    await user.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(tab('Cancelled')).toHaveFocus();
    expect(within(panel()).getByRole('article', { name: 'Hamlet' })).toBeInTheDocument();
  });

  it('lists cancelled bookings most recently cancelled first', async () => {
    const older = buildBooking({ event: buildEvent({ name: 'Older cancel' }), status: 'cancelled', cancellable: false, cancelledAt: hoursFromNow(-48) });
    const newer = buildBooking({ event: buildEvent({ name: 'Newer cancel' }), status: 'cancelled', cancellable: false, cancelledAt: hoursFromNow(-2) });
    mockApi({ 'GET /bookings/me': [200, [older, newer]] });
    openMyBookings('/bookings?tab=cancelled');

    await screen.findByRole('article', { name: 'Newer cancel' });
    const names = within(panel()).getAllByRole('heading').map((heading) => heading.textContent);
    expect(names).toEqual(['Newer cancel', 'Older cancel']);
  });

  it('suggests browsing more events under the bookings', async () => {
    mockApi({ 'GET /bookings/me': [200, [confirmed]], 'GET /events': [200, []] });
    const { user } = openMyBookings();

    const banner = await screen.findByRole('region', { name: 'Looking for your next live show?' });
    await user.click(within(banner).getByRole('link', { name: 'Browse events' }));

    expect(await screen.findByRole('heading', { name: 'Upcoming events' })).toBeInTheDocument();
  });

  it('shows a friendly message in a section with nothing in it', async () => {
    mockApi({ 'GET /bookings/me': [200, [confirmed]] });
    const { user } = openMyBookings();

    await screen.findByRole('article', { name: 'City T20 League Final' });
    await user.click(tab('Cancelled'));

    expect(within(panel()).getByText('No cancelled bookings')).toBeInTheDocument();
    expect(tab('Cancelled')).toHaveTextContent('Cancelled0');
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
    await waitFor(() => expect(tab('Cancelled')).toHaveTextContent('Cancelled1'));
    expect(within(panel()).getByText('No upcoming bookings')).toBeInTheDocument();
    await user.click(tab('Cancelled'));
    const booking = within(panel()).getByRole('article', { name: 'City T20 League Final' });
    expect(within(booking).getByText('Cancelled')).toBeInTheDocument();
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
