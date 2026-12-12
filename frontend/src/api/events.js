import { apiRequest } from './client.js';

const startOfLocalDay = (date) => new Date(`${date}T00:00:00`).toISOString();
const endOfLocalDay = (date) => new Date(`${date}T23:59:59.999`).toISOString();


export function toSearchQuery(filters) {
  const query = {};
  for (const [key, raw] of Object.entries(filters)) {
    const value = typeof raw === 'string' ? raw.trim() : raw;
    if (value === undefined || value === null || value === '') continue;
    if (key === 'dateFrom') query.dateFrom = startOfLocalDay(value);
    else if (key === 'dateTo') query.dateTo = endOfLocalDay(value);
    else query[key] = value;
  }
  return query;
}

export const hasActiveFilters = (filters) => Object.keys(toSearchQuery(filters)).length > 0;

export const listEvents = () => apiRequest('/events');
export const searchEvents = (filters) => apiRequest('/events/search', { query: toSearchQuery(filters) });
export const createEvent = (event) => apiRequest('/events', { method: 'POST', body: event });
export const updateEvent = (id, changes) => apiRequest(`/events/${id}`, { method: 'PUT', body: changes });
export const deleteEvent = (id) => apiRequest(`/events/${id}`, { method: 'DELETE' });
export const addSeats = (id, seats) =>
  apiRequest(`/events/${id}/add-seats`, { method: 'POST', body: { seats } });
export const bookTickets = (id, tickets) =>
  apiRequest(`/events/${id}/book`, { method: 'POST', body: { tickets } });
