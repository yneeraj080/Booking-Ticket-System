import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  addSeats,
  createEvent,
  deleteEvent,
  hasActiveFilters,
  listEvents,
  searchEvents,
  toSearchQuery,
  updateEvent,
} from '../api/events.js';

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

/** Admin write operations. Each one refreshes every cached event list when it succeeds. */
function useEventMutation(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: EVENTS_KEY }),
  });
}

export const useCreateEvent = () => useEventMutation(createEvent);
export const useUpdateEvent = () => useEventMutation(({ id, changes }) => updateEvent(id, changes));
export const useDeleteEvent = () => useEventMutation(deleteEvent);
export const useAddSeats = () => useEventMutation(({ id, seats }) => addSeats(id, seats));
