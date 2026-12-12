import { CalendarPlus, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { AddSeatsControl } from '../components/admin/AddSeatsControl.jsx';
import { EventFormModal } from '../components/admin/EventFormModal.jsx';
import { CategoryBadge } from '../components/events/CategoryBadge.jsx';
import { PageHeader } from '../components/Layout.jsx';
import { Alert } from '../components/ui/Alert.jsx';
import { Button } from '../components/ui/Button.jsx';
import { ConfirmDialog } from '../components/ui/ConfirmDialog.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useDeleteEvent, useEventsQuery } from '../hooks/useEvents.js';
import { formatEventDate, formatPrice, pluralize } from '../utils/format.js';

function StatCard({ label, value }) {
  return (
    <div className="flex flex-col gap-1 rounded-2xl border border-outline-variant bg-surface p-5 shadow-card">
      <dt className="text-label-md font-semibold text-on-surface-muted">{label}</dt>
      <dd className="text-headline-md font-bold tabular-nums">{value}</dd>
    </div>
  );
}

function catalogueStats(events) {
  return [
    ['Upcoming events', events.length],
    ['Sold out', events.filter((event) => event.seatsAvailable === 0).length],
    ['Few left', events.filter((event) => event.seatsAvailable > 0 && event.seatsAvailable <= 10).length],
    ['Seats available', events.reduce((sum, event) => sum + event.seatsAvailable, 0)],
  ];
}

function tableSummary(events) {
  const seats = events.reduce((sum, event) => sum + event.seatsAvailable, 0);
  const activeListings = events.filter((event) => event.seatsAvailable > 0).length;
  return `Showing ${events.length} of ${pluralize(events.length, 'event')} · ${pluralize(seats, 'seat')} open across ${pluralize(activeListings, 'active listing')}`;
}

const iconButton = 'rounded-lg p-2 transition-colors';

export default function AdminPage() {
  const { data: events, isPending, error } = useEventsQuery();
  const deletion = useDeleteEvent();
  const showToast = useToast();
  const [form, setForm] = useState(null);
  const [toDelete, setToDelete] = useState(null);

  const closeDelete = () => {
    setToDelete(null);
    deletion.reset();
  };

  const confirmDelete = () =>
    deletion.mutate(toDelete.id, {
      onSuccess: () => {
        showToast(`${toDelete.name} deleted`);
        closeDelete();
      },
    });

  const newEventButton = (
    <Button onClick={() => setForm({})}>
      <Plus className="size-4" aria-hidden="true" />
      New event
    </Button>
  );

  return (
    <>
      <PageHeader
        title="Manage events"
        subtitle="Create listings, top up seat inventory and update schedules."
        actions={newEventButton}
      />

      {error && <Alert>{error.message}</Alert>}
      {isPending && <p className="text-body-md text-on-surface-muted">Loading events…</p>}

      {events && (
        <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {catalogueStats(events).map(([label, value]) => (
            <StatCard key={label} label={label} value={value.toLocaleString('en-IN')} />
          ))}
        </dl>
      )}

      {events?.length === 0 && (
        <EmptyState icon={CalendarPlus} title="No upcoming events" action={newEventButton}>
          Create your first event to open it for booking.
        </EmptyState>
      )}

      {events?.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-outline-variant bg-surface shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] text-left text-body-md">
              <caption className="sr-only">Event catalogue</caption>
              <thead className="bg-surface-background text-label-md text-on-surface-muted uppercase">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Code</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Name</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Category</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Date &amp; time</th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">Price</th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">Seats</th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {events.map((event) => (
                  <tr key={event.id} className="transition-colors hover:bg-surface-background/60">
                    <td className="px-4 py-3 font-mono text-label-md font-semibold">{event.code}</td>
                    <td className="px-4 py-3">
                      <div className="font-semibold">{event.name}</div>
                      <div className="text-label-md text-on-surface-muted">{event.venue}</div>
                    </td>
                    <td className="px-4 py-3">
                      <CategoryBadge category={event.category} />
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap tabular-nums">{formatEventDate(event.startsAt)}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums">{formatPrice(event.ticketPrice)}</td>
                    <td
                      className={`px-4 py-3 text-right font-mono font-semibold tabular-nums ${
                        event.seatsAvailable === 0 ? 'text-error' : ''
                      }`}
                    >
                      {event.seatsAvailable.toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <AddSeatsControl event={event} />
                        <button
                          type="button"
                          className={`${iconButton} text-on-surface-muted hover:bg-surface-container hover:text-on-surface`}
                          aria-label={`Edit ${event.name}`}
                          title="Edit"
                          onClick={() => setForm({ event })}
                        >
                          <Pencil className="size-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className={`${iconButton} text-error hover:bg-error-container`}
                          aria-label={`Delete ${event.name}`}
                          title="Delete"
                          onClick={() => setToDelete(event)}
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-outline-variant bg-surface-background px-4 py-3">
            <span className="text-body-md text-on-surface-muted tabular-nums">{tableSummary(events)}</span>
            <span className="font-mono text-mono-code text-on-surface-muted">Currency: INR (₹)</span>
          </div>
        </div>
      )}

      {form && <EventFormModal event={form.event} onClose={() => setForm(null)} />}

      {toDelete && (
        <ConfirmDialog
          title={`Delete ${toDelete.name}?`}
          confirmLabel="Delete event"
          cancelLabel="Keep event"
          onConfirm={confirmDelete}
          onCancel={closeDelete}
          loading={deletion.isPending}
          error={deletion.error}
        >
          This also removes its bookings and cannot be undone.
        </ConfirmDialog>
      )}
    </>
  );
}
