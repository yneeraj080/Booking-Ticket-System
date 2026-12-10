import { CalendarDays, MapPin } from 'lucide-react';
import { useId } from 'react';
import { categoryStyle } from '../../utils/categories.js';
import { formatEventDate, formatPrice, isEventStarted, pluralize } from '../../utils/format.js';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { CategoryBadge } from './CategoryBadge.jsx';

const FEW_SEATS = 10;

/** Why an event cannot be booked right now, or null if it can. */
function unavailableReason(event, now) {
  if (isEventStarted(event, now)) return 'Event started';
  if (event.seatsAvailable === 0) return 'Sold out';
  return null;
}

/** One event in the catalogue grid, with a Book button that is disabled when booking is impossible. */
export function EventCard({ event, onBook, now = new Date() }) {
  const titleId = useId();
  const blockedBy = unavailableReason(event, now);
  const soldOut = event.seatsAvailable === 0;
  const fewLeft = !soldOut && event.seatsAvailable <= FEW_SEATS;

  return (
    <article
      aria-labelledby={titleId}
      className="flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-outline-variant bg-surface shadow-card transition-transform duration-150 hover:-translate-y-0.5"
    >
      <div>
        <div aria-hidden="true" className={`h-1.5 ${categoryStyle(event.category).strip}`} />
        <div className="flex flex-col gap-4 p-6">
          <header className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CategoryBadge category={event.category} />
                {fewLeft && <Badge tone="warning">Few left</Badge>}
              </div>
              {soldOut ? (
                <Badge tone="error">Sold out</Badge>
              ) : (
                <span className="text-body-md text-on-surface-muted tabular-nums">
                  {pluralize(event.seatsAvailable, 'seat')} left
                </span>
              )}
            </div>
            <h2 id={titleId} className="text-title-lg font-semibold">
              {event.name}
            </h2>
          </header>
          <dl className="flex flex-col gap-2 text-body-md text-on-surface-muted">
            <div className="flex items-center gap-2">
              <dt>
                <MapPin className="size-4.5" aria-label="Venue" />
              </dt>
              <dd>{event.venue}</dd>
            </div>
            <div className="flex items-center gap-2">
              <dt>
                <CalendarDays className="size-4.5" aria-label="Date and time" />
              </dt>
              <dd className="tabular-nums">{formatEventDate(event.startsAt, now)}</dd>
            </div>
          </dl>
        </div>
      </div>

      <footer className="flex flex-col gap-4 px-6 pt-2 pb-6">
        <div className="flex items-baseline justify-between border-t border-outline-variant pt-4">
          <span className="text-body-md text-on-surface-muted">Price</span>
          <span className="font-mono text-price-lg font-bold tabular-nums">{formatPrice(event.ticketPrice)}</span>
        </div>
        <Button className="w-full" disabled={Boolean(blockedBy)} onClick={() => onBook(event)}>
          {blockedBy ?? 'Book tickets'}
        </Button>
      </footer>
    </article>
  );
}

/** Grey placeholder with the same shape as an EventCard. */
export function EventCardSkeleton() {
  return (
    <div className="flex h-80 animate-pulse flex-col overflow-hidden rounded-2xl border border-outline-variant bg-surface">
      <div className="h-1.5 bg-surface-container-high" />
      <div className="flex flex-1 flex-col gap-4 p-6">
        <div className="h-5 w-24 rounded-full bg-surface-container" />
        <div className="h-6 w-3/4 rounded-lg bg-surface-container" />
        <div className="h-4 w-1/2 rounded-lg bg-surface-container" />
        <div className="h-4 w-2/3 rounded-lg bg-surface-container" />
        <div className="mt-auto h-10 rounded-lg bg-surface-container" />
      </div>
    </div>
  );
}
