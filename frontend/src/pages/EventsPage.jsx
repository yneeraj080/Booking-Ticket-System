import { CalendarX2, SearchX } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { hasActiveFilters } from '../api/events.js';
import { BookingModal } from '../components/events/BookingModal.jsx';
import { EventCard, EventCardSkeleton } from '../components/events/EventCard.jsx';
import { EventFilters } from '../components/events/EventFilters.jsx';
import { PageHeader } from '../components/Layout.jsx';
import { Alert } from '../components/ui/Alert.jsx';
import { Button } from '../components/ui/Button.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { useDebouncedValue } from '../hooks/useDebouncedValue.js';
import { useEventsQuery } from '../hooks/useEvents.js';
import { pluralize } from '../utils/format.js';

const EMPTY_FILTERS = { name: '', venue: '', category: '', dateFrom: '', dateTo: '', minPrice: '', maxPrice: '' };

function readFilters(searchParams) {
  return Object.fromEntries(Object.keys(EMPTY_FILTERS).map((key) => [key, searchParams.get(key) ?? '']));
}

/** Only non-empty filters go into the URL, e.g. "?category=sports&maxPrice=2000". */
function toUrlParams(filters) {
  return new URLSearchParams(Object.entries(filters).filter(([, value]) => value !== ''));
}

/** Readable error text, listing each validation problem when there are any. */
function describeError(error) {
  return error.details?.length ? error.details.map((detail) => detail.message).join(' ') : error.message;
}

/**
 * The catalogue. Applied filters live in the URL (shareable, survive reloads); the inputs
 * hold a draft that is written to the URL 300 ms after the user stops typing.
 */
export default function EventsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const applied = useMemo(() => readFilters(searchParams), [searchParams]);
  const [draft, setDraft] = useState(applied);
  const debouncedDraft = useDebouncedValue(draft, 300);
  const [selectedEvent, setSelectedEvent] = useState(null);

  useEffect(() => {
    const next = toUrlParams(debouncedDraft);
    if (next.toString() !== toUrlParams(applied).toString()) setSearchParams(next, { replace: true });
    // Only react to the user's (debounced) edits, not to URL changes we caused ourselves.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedDraft]);

  const clearFilters = () => {
    setDraft(EMPTY_FILTERS);
    setSearchParams({}, { replace: true });
  };

  const { data: events, isPending, error } = useEventsQuery(applied);
  const filtered = hasActiveFilters(applied);
  const now = new Date();

  return (
    <>
      <PageHeader
        title="Upcoming events"
        subtitle="Discover live concerts, tech conferences, sports finals, theatre, comedy and festivals near you."
      />

      <EventFilters
        values={draft}
        onChange={(field, value) => setDraft((current) => ({ ...current, [field]: value }))}
        onClear={clearFilters}
      />

      {error && <Alert>{describeError(error)}</Alert>}

      {isPending && !error && (
        <div aria-label="Loading events" aria-busy="true" className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <EventCardSkeleton key={index} />
          ))}
        </div>
      )}

      {events?.length === 0 &&
        (filtered ? (
          <EmptyState
            icon={SearchX}
            title="No events match your filters"
            action={<Button onClick={clearFilters}>Clear all filters</Button>}
          >
            Try a different name, venue or date range.
          </EmptyState>
        ) : (
          <EmptyState icon={CalendarX2} title="No upcoming events yet">
            New events are added all the time. Check back soon.
          </EmptyState>
        ))}

      {events?.length > 0 && (
        <section aria-label="Events" className="flex flex-col gap-4">
          <p className="text-body-md text-on-surface-muted">Showing {pluralize(events.length, 'event')}</p>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <EventCard key={event.id} event={event} now={now} onBook={setSelectedEvent} />
            ))}
          </div>
        </section>
      )}

      {selectedEvent && <BookingModal event={selectedEvent} onClose={() => setSelectedEvent(null)} />}
    </>
  );
}
