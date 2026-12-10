import { TicketX } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { BookingCard, BookingCardSkeleton } from '../components/bookings/BookingCard.jsx';
import { PageHeader } from '../components/Layout.jsx';
import { Alert } from '../components/ui/Alert.jsx';
import { ConfirmDialog } from '../components/ui/ConfirmDialog.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useCancelBooking, useMyBookingsQuery } from '../hooks/useBookings.js';
import { pluralize } from '../utils/format.js';

export default function MyBookingsPage() {
  const { data: bookings, isPending, error } = useMyBookingsQuery();
  const cancellation = useCancelBooking();
  const showToast = useToast();
  const [toCancel, setToCancel] = useState(null);

  const closeDialog = () => {
    setToCancel(null);
    cancellation.reset();
  };

  const confirmCancel = () =>
    cancellation.mutate(toCancel.id, {
      onSuccess: (booking) => {
        showToast(`Booking cancelled. ${pluralize(booking.tickets, 'ticket')} released.`);
        closeDialog();
      },
    });

  return (
    <>
      <PageHeader
        title="My bookings"
        subtitle="Your confirmed passes, past events and cancelled reservations."
      />

      {error && <Alert>{error.message}</Alert>}

      {isPending && (
        <div aria-label="Loading bookings" aria-busy="true" className="flex flex-col gap-4">
          <BookingCardSkeleton />
          <BookingCardSkeleton />
        </div>
      )}

      {bookings?.length === 0 && (
        <EmptyState
          icon={TicketX}
          title="You haven't booked anything yet"
          action={
            <Link to="/" className="rounded-lg bg-primary px-4 py-2.5 text-label-lg font-semibold text-on-primary hover:bg-primary-hover">
              Browse events
            </Link>
          }
        >
          Find a concert, match or show you love and grab your seats.
        </EmptyState>
      )}

      {bookings?.length > 0 && (
        <section aria-label="Bookings" className="flex flex-col gap-4">
          {bookings.map((booking) => (
            <BookingCard key={booking.id} booking={booking} onCancel={setToCancel} />
          ))}
        </section>
      )}

      {toCancel && (
        <ConfirmDialog
          title="Cancel this booking?"
          confirmLabel="Yes, cancel"
          cancelLabel="Keep booking"
          onConfirm={confirmCancel}
          onCancel={closeDialog}
          loading={cancellation.isPending}
          error={cancellation.error}
        >
          Your {pluralize(toCancel.tickets, 'ticket')} for {toCancel.event.name} will be released.
        </ConfirmDialog>
      )}
    </>
  );
}
