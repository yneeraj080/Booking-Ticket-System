import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { cancelBooking, listMyBookings } from '../api/bookings.js';
import { bookTickets } from '../api/events.js';
import { EVENTS_KEY } from './useEvents.js';

export const MY_BOOKINGS_KEY = ['bookings', 'me'];

/** Seat counts and the user's bookings both change when a booking is made or cancelled. */
function useRefreshAfterBookingChange() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: EVENTS_KEY });
    queryClient.invalidateQueries({ queryKey: MY_BOOKINGS_KEY });
  };
}

export function useMyBookingsQuery() {
  return useQuery({ queryKey: MY_BOOKINGS_KEY, queryFn: listMyBookings });
}

/** Refreshes on failure too: a "not enough seats" error means our seat counts are stale. */
export function useBookTickets() {
  const refresh = useRefreshAfterBookingChange();
  return useMutation({
    mutationFn: ({ eventId, tickets }) => bookTickets(eventId, tickets),
    onSettled: refresh,
  });
}

export function useCancelBooking() {
  const refresh = useRefreshAfterBookingChange();
  return useMutation({ mutationFn: cancelBooking, onSettled: refresh });
}
