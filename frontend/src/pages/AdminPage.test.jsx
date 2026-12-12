import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mockApi } from '../test/fetchMock.js';
import { buildEvent } from '../test/fixtures.js';
import { adminSession, renderApp } from '../test/renderApp.jsx';

afterEach(() => vi.unstubAllGlobals());

const rock = buildEvent({
  id: 1,
  code: 'ROCK-NIGHT',
  name: 'Indie Rock Night',
  venue: 'Blue Frog, Mumbai',
  category: 'concert',
  startsAt: '2027-03-14T14:30:00.000Z',
  ticketPrice: 799,
  seatsAvailable: 120,
});
const hamlet = buildEvent({ id: 2, code: 'HAMLET', name: 'Hamlet', category: 'theatre', seatsAvailable: 0 });
const t20 = buildEvent({ id: 3, code: 'T20-FINAL', name: 'T20 Final', category: 'sports', seatsAvailable: 5 });

function openAdmin(routes = {}) {
  const api = mockApi({ 'GET /events': [200, [rock, hamlet, t20]], ...routes });
  const utils = renderApp({ route: '/admin', session: adminSession });
  return { api, ...utils };
}

const row = (name) => screen.getByRole('row', { name: new RegExp(name) });
const countRequests = (api, method, path) =>
  api.requests.filter((request) => request.method === method && request.path === path).length;

describe('AdminPage overview', () => {
  it('summarises the catalogue and lists every upcoming event', async () => {
    openAdmin();

    expect(await screen.findByRole('heading', { name: 'Manage events' })).toBeInTheDocument();
    expect(await screen.findByRole('row', { name: /Indie Rock Night/ })).toBeInTheDocument();
    expect(screen.getByText('Upcoming events').nextElementSibling).toHaveTextContent('3');
    expect(screen.getByText('Sold out').nextElementSibling).toHaveTextContent('1');
    expect(screen.getByText('Few left').nextElementSibling).toHaveTextContent('1');
    expect(screen.getByText('Seats available').nextElementSibling).toHaveTextContent('125');
    expect(screen.getByText('Showing 3 of 3 events · 125 seats open across 2 active listings')).toBeInTheDocument();
    expect(screen.getByText('Currency: INR (₹)')).toBeInTheDocument();

    const rockRow = row('Indie Rock Night');
    expect(within(rockRow).getByText('ROCK-NIGHT')).toBeInTheDocument();
    expect(within(rockRow).getByText('₹799')).toBeInTheDocument();
    expect(within(rockRow).getByText('120')).toBeInTheDocument();
  });

  it('invites the admin to create the first event when there are none', async () => {
    mockApi({ 'GET /events': [200, []] });
    renderApp({ route: '/admin', session: adminSession });

    expect(await screen.findByText('No upcoming events')).toBeInTheDocument();
  });
});

describe('creating an event', () => {
  async function fillCreateForm(user) {
    await user.click(await screen.findByRole('button', { name: 'New event' }));
    const dialog = screen.getByRole('dialog', { name: 'Create event' });
    await user.type(within(dialog).getByLabelText('Event code'), 'jazz-2027');
    await user.type(within(dialog).getByLabelText('Name'), 'Jazz by the Bay');
    await user.type(within(dialog).getByLabelText('Venue'), 'NCPA, Mumbai');
    await user.selectOptions(within(dialog).getByLabelText('Category'), 'concert');
    fireEvent.change(within(dialog).getByLabelText('Date & time'), { target: { value: '2027-02-20T19:30' } });
    await user.type(within(dialog).getByLabelText('Ticket price (₹)'), '1200');
    await user.type(within(dialog).getByLabelText('Seats available'), '250');
    await user.type(within(dialog).getByLabelText('Description'), 'Smooth jazz evening.');
    await user.click(within(dialog).getByRole('button', { name: 'Save event' }));
    return dialog;
  }

  it('posts the new event, closes the form, confirms and refreshes', async () => {
    const { api, user } = openAdmin({ 'POST /events': [201, buildEvent({ name: 'Jazz by the Bay' })] });

    await fillCreateForm(user);

    expect(await screen.findByText('Jazz by the Bay created')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(api.requests.find((request) => request.method === 'POST').body).toEqual({
      code: 'jazz-2027',
      name: 'Jazz by the Bay',
      venue: 'NCPA, Mumbai',
      category: 'concert',
      startsAt: '2027-02-20T14:00:00.000Z',
      ticketPrice: 1200,
      seatsAvailable: 250,
      description: 'Smooth jazz evening.',
    });
    await waitFor(() => expect(countRequests(api, 'GET', '/events')).toBe(2));
  });

  it('shows a duplicate event code under the code field', async () => {
    const { user } = openAdmin({
      'POST /events': [409, { error: { message: 'An event with code JAZZ-2027 already exists' } }],
    });

    const dialog = await fillCreateForm(user);

    expect(await within(dialog).findByText('An event with code JAZZ-2027 already exists')).toBeInTheDocument();
    expect(within(dialog).getByLabelText('Event code')).toHaveAttribute('aria-invalid', 'true');
  });

  it('shows validation errors next to the matching fields', async () => {
    const { user } = openAdmin({
      'POST /events': [
        400,
        {
          error: {
            message: 'Validation failed',
            details: [{ field: 'startsAt', message: 'Event date must be in the future' }],
          },
        },
      ],
    });

    const dialog = await fillCreateForm(user);

    expect(await within(dialog).findByText('Event date must be in the future')).toBeInTheDocument();
    expect(within(dialog).getByLabelText('Date & time')).toHaveAttribute('aria-invalid', 'true');
  });
});

describe('editing an event', () => {
  it('pre-fills the form and sends only the fields that changed', async () => {
    const { api, user } = openAdmin({ 'PUT /events/1': [200, { ...rock, name: 'Late Night Rock' }] });

    await user.click(await screen.findByRole('button', { name: 'Edit Indie Rock Night' }));
    const dialog = screen.getByRole('dialog', { name: 'Edit event' });
    expect(within(dialog).getByLabelText('Event code')).toHaveValue('ROCK-NIGHT');
    expect(within(dialog).getByLabelText('Date & time')).toHaveValue('2027-03-14T20:00');
    expect(within(dialog).getByLabelText('Ticket price (₹)')).toHaveValue(799);

    const name = within(dialog).getByLabelText('Name');
    await user.clear(name);
    await user.type(name, 'Late Night Rock');
    await user.click(within(dialog).getByRole('button', { name: 'Save event' }));

    expect(await screen.findByText('Late Night Rock updated')).toBeInTheDocument();
    expect(api.requests.find((request) => request.method === 'PUT').body).toEqual({ name: 'Late Night Rock' });
  });

  it('just closes when nothing was changed', async () => {
    const { api, user } = openAdmin();

    await user.click(await screen.findByRole('button', { name: 'Edit Indie Rock Night' }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Save event' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(api.requests.some((request) => request.method === 'PUT')).toBe(false);
  });
});

describe('deleting an event', () => {
  it('asks first, then deletes and confirms', async () => {
    const { api, user } = openAdmin({ 'DELETE /events/1': [204] });

    await user.click(await screen.findByRole('button', { name: 'Delete Indie Rock Night' }));
    const dialog = screen.getByRole('alertdialog', { name: 'Delete Indie Rock Night?' });
    expect(dialog).toHaveTextContent('This also removes its bookings and cannot be undone.');

    await user.click(within(dialog).getByRole('button', { name: 'Delete event' }));

    expect(await screen.findByText('Indie Rock Night deleted')).toBeInTheDocument();
    expect(countRequests(api, 'DELETE', '/events/1')).toBe(1);
  });

  it('keeps the event when the admin changes their mind', async () => {
    const { api, user } = openAdmin();

    await user.click(await screen.findByRole('button', { name: 'Delete Indie Rock Night' }));
    await user.click(screen.getByRole('button', { name: 'Keep event' }));

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(api.requests.some((request) => request.method === 'DELETE')).toBe(false);
  });
});

describe('adding seats', () => {
  it('adds the typed number of seats to that event', async () => {
    const { api, user } = openAdmin({ 'POST /events/2/add-seats': [200, { ...hamlet, seatsAvailable: 50 }] });

    const input = await screen.findByLabelText('Seats to add to Hamlet');
    const add = screen.getByRole('button', { name: 'Add seats to Hamlet' });
    expect(add).toBeDisabled();

    await user.type(input, '50');
    await user.click(add);

    expect(await screen.findByText('Added 50 seats to Hamlet')).toBeInTheDocument();
    expect(api.requests.find((request) => request.path === '/events/2/add-seats').body).toEqual({ seats: 50 });
    expect(input).toHaveValue(null);
  });

  it('reports a failure as an error notification', async () => {
    const { user } = openAdmin({
      'POST /events/2/add-seats': [404, { error: { message: 'Event not found' } }],
    });

    await user.type(await screen.findByLabelText('Seats to add to Hamlet'), '5');
    await user.click(screen.getByRole('button', { name: 'Add seats to Hamlet' }));

    expect(await screen.findByText('Event not found')).toBeInTheDocument();
  });
});
