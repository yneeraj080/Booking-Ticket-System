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

export const EVENTS_KEY = ['events'];

export function useEventsQuery(filters = {}) {
  const filtered = hasActiveFilters(filters);
  return useQuery({
    queryKey: [...EVENTS_KEY, filtered ? toSearchQuery(filters) : 'all'],
    queryFn: () => (filtered ? searchEvents(filters) : listEvents()),
    placeholderData: keepPreviousData,
  });
}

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
