import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { hasActiveFilters, listEvents, searchEvents, toSearchQuery } from '../api/events.js';

/** Cache key prefix for every event list; invalidate it after anything changes seats or events. */
export const EVENTS_KEY = ['events'];

/**
 * Upcoming events, filtered when any filter is set. While new results load,
 * the previous list stays on screen instead of flashing a spinner.
 */
export function useEventsQuery(filters = {}) {
  const filtered = hasActiveFilters(filters);
  return useQuery({
    queryKey: [...EVENTS_KEY, filtered ? toSearchQuery(filters) : 'all'],
    queryFn: () => (filtered ? searchEvents(filters) : listEvents()),
    placeholderData: keepPreviousData,
  });
}
