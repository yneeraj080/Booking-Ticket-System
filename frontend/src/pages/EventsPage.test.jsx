import { screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mockApi } from '../test/fetchMock.js';
import { buildEvent, hoursFromNow } from '../test/fixtures.js';
import { renderApp, userSession } from '../test/renderApp.jsx';

afterEach(() => vi.unstubAllGlobals());

const openEvents = (route = '/') => renderApp({ route, session: userSession });
const card = (name) => screen.getByRole('article', { name });

describe('EventsPage', () => {
  it('shows a loading state, then a card for every upcoming event', async () => {
    mockApi({
      'GET /events': [
        200,
        [
          buildEvent({ name: 'Indie Rock Night', venue: 'Blue Frog, Mumbai', category: 'concert', ticketPrice: 799 }),
          buildEvent({ name: 'React Summit India', category: 'conference', ticketPrice: 2499, seatsAvailable: 300 }),
        ],
      ],
    });
    openEvents();

    expect(screen.getByLabelText('Loading events')).toBeInTheDocument();

    const rock = await screen.findByRole('article', { name: 'Indie Rock Night' });
    expect(within(rock).getByText('Concert')).toBeInTheDocument();
    expect(within(rock).getByText('Blue Frog, Mumbai')).toBeInTheDocument();
    expect(within(rock).getByText('₹799')).toBeInTheDocument();
    expect(within(rock).getByText('120 seats left')).toBeInTheDocument();
    expect(within(rock).getByRole('button', { name: 'Book tickets' })).toBeEnabled();
    expect(within(card('React Summit India')).getByText('₹2,499')).toBeInTheDocument();
  });

  it('flags events with 10 or fewer seats as "Few left"', async () => {
    mockApi({ 'GET /events': [200, [buildEvent({ name: 'T20 Final', seatsAvailable: 5 })]] });
    openEvents();

    const t20 = await screen.findByRole('article', { name: 'T20 Final' });
    expect(within(t20).getByText('Few left')).toBeInTheDocument();
    expect(within(t20).getByText('5 seats left')).toBeInTheDocument();
  });

  it('disables booking for sold-out events', async () => {
    mockApi({ 'GET /events': [200, [buildEvent({ name: 'Hamlet', seatsAvailable: 0 })]] });
    openEvents();

    const hamlet = await screen.findByRole('article', { name: 'Hamlet' });
    expect(within(hamlet).getByRole('button', { name: 'Sold out' })).toBeDisabled();
  });

  it('disables booking once an event has started', async () => {
    mockApi({ 'GET /events': [200, [buildEvent({ name: 'Matinee', startsAt: hoursFromNow(-0.1) })]] });
    openEvents();

    const matinee = await screen.findByRole('article', { name: 'Matinee' });
    expect(within(matinee).getByRole('button', { name: 'Event started' })).toBeDisabled();
  });

  it('says so when no events are scheduled', async () => {
    mockApi({ 'GET /events': [200, []] });
    openEvents();

    expect(await screen.findByText('No upcoming events yet')).toBeInTheDocument();
  });

  it('shows the API error if events cannot be loaded', async () => {
    mockApi({ 'GET /events': [500, { error: { message: 'Internal server error' } }] });
    openEvents();

    expect(await screen.findByRole('alert')).toHaveTextContent('Internal server error');
  });

  it('logs the user out when their session has expired', async () => {
    mockApi({ 'GET /events': [401, { error: { message: 'Invalid or expired token' } }] });
    openEvents();

    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Your session has expired');
  });
});

describe('EventsPage search and filters', () => {
  it('searches by name as the user types', async () => {
    const api = mockApi({
      'GET /events': [200, [buildEvent({ name: 'Indie Rock Night' }), buildEvent({ name: 'Hamlet' })]],
      'GET /events/search': [200, [buildEvent({ name: 'Indie Rock Night' })]],
    });
    const { user } = openEvents();
    await screen.findByRole('article', { name: 'Hamlet' });

    await user.type(screen.getByLabelText('Search'), 'rock');

    await waitFor(() => expect(screen.queryByRole('article', { name: 'Hamlet' })).not.toBeInTheDocument());
    const searches = api.requests.filter((request) => request.path === '/events/search');
    expect(searches.at(-1).query).toEqual({ name: 'rock' });
  });

  it('applies filters found in the URL, so filtered views can be shared', async () => {
    const api = mockApi({ 'GET /events/search': [200, [buildEvent({ name: 'T20 Final', category: 'sports' })]] });
    openEvents('/?category=sports&maxPrice=2000');

    expect(await screen.findByRole('article', { name: 'T20 Final' })).toBeInTheDocument();
    expect(api.requests[0].query).toEqual({ category: 'sports', maxPrice: '2000' });
    expect(screen.getByLabelText('Category')).toHaveValue('sports');
    expect(screen.getByLabelText('Max price (₹)')).toHaveValue(2000);
  });

  it('sends the date range as whole local days', async () => {
    const api = mockApi({
      'GET /events': [200, []],
      'GET /events/search': [200, []],
    });
    const { user } = openEvents();

    await user.type(screen.getByLabelText('Date from'), '2026-12-14');

    await waitFor(() =>
      expect(api.requests.at(-1).query).toEqual({ dateFrom: '2026-12-13T18:30:00.000Z' }),
    );
  });

  it('shows an empty state with a way to clear filters when nothing matches', async () => {
    const api = mockApi({
      'GET /events': [200, [buildEvent({ name: 'Hamlet' })]],
      'GET /events/search': [200, []],
    });
    const { user } = openEvents('/?name=opera');

    expect(await screen.findByText('No events match your filters')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Clear all filters' }));

    expect(await screen.findByRole('article', { name: 'Hamlet' })).toBeInTheDocument();
    expect(screen.getByLabelText('Search')).toHaveValue('');
    expect(api.requests.at(-1).path).toBe('/events');
  });

  it('keeps the filters in a sidebar next to the results', async () => {
    mockApi({ 'GET /events': [200, [buildEvent({ name: 'Hamlet' })]] });
    openEvents();

    const sidebar = await screen.findByRole('complementary', { name: 'Event filters' });
    expect(within(sidebar).getByLabelText('Search')).toBeInTheDocument();
    expect(within(sidebar).getByRole('button', { name: 'Clear filters' })).toBeDisabled();
  });

  it('opens the filters in a popup on smaller screens, updating results live', async () => {
    const api = mockApi({
      'GET /events': [200, [buildEvent({ name: 'Hamlet' }), buildEvent({ name: 'T20 Final', category: 'sports' })]],
      'GET /events/search': [200, [buildEvent({ name: 'T20 Final', category: 'sports' })]],
    });
    const { user } = openEvents();
    await screen.findByRole('article', { name: 'Hamlet' });

    await user.click(screen.getByRole('button', { name: 'Filters' }));
    const dialog = screen.getByRole('dialog', { name: 'Filters' });
    await user.selectOptions(within(dialog).getByLabelText('Category'), 'sports');

    expect(await within(dialog).findByRole('button', { name: 'Show 1 event' })).toBeInTheDocument();
    expect(api.requests.at(-1).query).toEqual({ category: 'sports' });

    await user.click(within(dialog).getByRole('button', { name: 'Show 1 event' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Filters, 1 active' })).toBeInTheDocument();
    expect(screen.queryByRole('article', { name: 'Hamlet' })).not.toBeInTheDocument();
  });

  it('clears every filter from the popup', async () => {
    const api = mockApi({
      'GET /events': [200, [buildEvent({ name: 'Hamlet' })]],
      'GET /events/search': [200, []],
    });
    const { user } = openEvents('/?venue=pune&maxPrice=500');
    await screen.findByText('No events match your filters');

    await user.click(screen.getByRole('button', { name: 'Filters, 2 active' }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Clear filters' }));

    expect(await screen.findByRole('article', { name: 'Hamlet' })).toBeInTheDocument();
    expect(within(screen.getByRole('dialog')).getByLabelText('Venue')).toHaveValue('');
    expect(api.requests.at(-1).path).toBe('/events');
  });

  it('shows validation errors from the search API', async () => {
    mockApi({
      'GET /events/search': [
        400,
        {
          error: {
            message: 'Validation failed',
            details: [{ field: 'maxPrice', message: 'maxPrice must be greater than or equal to minPrice' }],
          },
        },
      ],
    });
    openEvents('/?minPrice=500&maxPrice=100');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'maxPrice must be greater than or equal to minPrice',
    );
  });
});
