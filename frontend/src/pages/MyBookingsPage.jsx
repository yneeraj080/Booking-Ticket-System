import { Ban, CalendarClock, History, PartyPopper, TicketX } from 'lucide-react';
import { useId, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { BookingCard, BookingCardSkeleton } from '../components/bookings/BookingCard.jsx';
import { PageHeader } from '../components/Layout.jsx';
import { Alert } from '../components/ui/Alert.jsx';
import { ConfirmDialog } from '../components/ui/ConfirmDialog.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { Tabs, tabButtonId } from '../components/ui/Tabs.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useCancelBooking, useMyBookingsQuery } from '../hooks/useBookings.js';
import { pluralize } from '../utils/format.js';

const time = (value) => new Date(value).getTime();

function groupBookings(bookings, now = Date.now()) {
  const upcoming = [];
  const past = [];
  const cancelled = [];
  for (const booking of bookings) {
    if (booking.status === 'cancelled') cancelled.push(booking);
    else if (time(booking.event.startsAt) > now) upcoming.push(booking);
    else past.push(booking);
  }
  upcoming.sort((a, b) => time(a.event.startsAt) - time(b.event.startsAt));
  past.sort((a, b) => time(b.event.startsAt) - time(a.event.startsAt));
  cancelled.sort((a, b) => time(b.cancelledAt ?? b.bookedAt) - time(a.cancelledAt ?? a.bookedAt));
  return { upcoming, past, cancelled };
}

const browseEventsLink = (
  <Link to="/" className="inline-flex rounded-lg bg-primary px-4 py-2.5 text-label-lg font-semibold text-on-primary hover:bg-primary-hover">
    Browse events
  </Link>
);

const SECTIONS = [
  {
    id: 'upcoming',
    label: 'Upcoming',
    icon: CalendarClock,
    empty: { title: 'No upcoming bookings', text: 'Tickets for events that are still ahead will show up here.' },
  },
  {
    id: 'past',
    label: 'Past',
    icon: History,
    empty: { title: 'No past events yet', text: 'Events you have attended will be listed here.' },
  },
  {
    id: 'cancelled',
    label: 'Cancelled',
    icon: Ban,
    empty: { title: 'No cancelled bookings', text: 'Bookings you cancel will be kept here for your records.' },
  },
];

function DiscoverBanner() {
  const headingId = useId();
  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-primary/20 bg-primary-container/60 p-5 sm:flex-row sm:items-center sm:p-6"
    >
      <div className="flex items-center gap-4">
        <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-on-primary">
          <PartyPopper className="size-5" aria-hidden="true" />
        </span>
        <div className="flex flex-col gap-0.5">
          <h2 id={headingId} className="text-title-md font-semibold">
            Looking for your next live show?
          </h2>
          <p className="text-body-md text-on-surface-muted">
            Explore upcoming concerts, comedy nights, sports finals and festivals across India.
          </p>
        </div>
      </div>
      <div className="shrink-0">{browseEventsLink}</div>
    </section>
  );
}

export default function MyBookingsPage() {
  const { data: bookings, isPending, error } = useMyBookingsQuery();
  const cancellation = useCancelBooking();
  const showToast = useToast();
  const [toCancel, setToCancel] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const panelId = useId();

  const requested = searchParams.get('tab');
  const tab = SECTIONS.some((section) => section.id === requested) ? requested : 'upcoming';
  const selectTab = (id) => setSearchParams(id === 'upcoming' ? {} : { tab: id }, { replace: true });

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

  const groups = bookings ? groupBookings(bookings) : null;
  const section = SECTIONS.find(({ id }) => id === tab);
  const visible = groups?.[tab] ?? [];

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
        <EmptyState icon={TicketX} title="You haven't booked anything yet" action={browseEventsLink}>
          Find a concert, match or show you love and grab your seats.
        </EmptyState>
      )}

      {bookings?.length > 0 && (
        <div className="flex flex-col gap-6">
          <Tabs
            label="Booking sections"
            panelId={panelId}
            selected={tab}
            onSelect={selectTab}
            tabs={SECTIONS.map(({ id, label, icon }) => ({ id, label, icon, count: groups[id].length }))}
          />

          <section
            role="tabpanel"
            id={panelId}
            aria-labelledby={tabButtonId(panelId, tab)}
            className="flex flex-col gap-4"
          >
            {visible.length === 0 ? (
              <EmptyState icon={section.icon} title={section.empty.title} action={section.empty.action}>
                {section.empty.text}
              </EmptyState>
            ) : (
              visible.map((booking) => <BookingCard key={booking.id} booking={booking} onCancel={setToCancel} />)
            )}
          </section>

          <DiscoverBanner />
        </div>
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
