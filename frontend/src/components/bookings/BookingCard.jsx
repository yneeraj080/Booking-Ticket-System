import { CalendarDays, Clock, MapPin } from 'lucide-react';
import { useId } from 'react';
import { formatBookedDate, formatEventDate, formatPrice, pluralize } from '../../utils/format.js';
import { CategoryBadge } from '../events/CategoryBadge.jsx';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';

const STATUS = {
  confirmed: { label: 'Confirmed', tone: 'success' },
  cancelled: { label: 'Cancelled', tone: 'error' },
};

export function BookingCard({ booking, onCancel }) {
  const titleId = useId();
  const { event } = booking;
  const isCancelled = booking.status === 'cancelled';
  const status = STATUS[booking.status] ?? STATUS.confirmed;

  return (
    <article
      aria-labelledby={titleId}
      className={`flex flex-col gap-4 rounded-2xl border border-outline-variant bg-surface p-5 shadow-card sm:flex-row sm:items-center sm:justify-between sm:p-6 ${
        isCancelled ? 'opacity-70' : ''
      }`}
    >
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <CategoryBadge category={event.category} />
          <Badge tone={status.tone}>{status.label}</Badge>
          <span className="text-label-md text-on-surface-muted">Booked on {formatBookedDate(booking.bookedAt)}</span>
          {isCancelled && booking.cancelledAt && (
            <span className="text-label-md text-error">Cancelled on {formatBookedDate(booking.cancelledAt)}</span>
          )}
        </div>
        <h2 id={titleId} className={`text-title-lg font-semibold ${isCancelled ? 'line-through decoration-1' : ''}`}>
          {event.name}
        </h2>
        <div className="flex flex-col gap-1.5 text-body-md text-on-surface-muted sm:flex-row sm:gap-5">
          <span className="flex items-center gap-2">
            <MapPin className="size-4" aria-hidden="true" />
            <span>{event.venue}</span>
          </span>
          <span className="flex items-center gap-2 tabular-nums">
            <CalendarDays className="size-4" aria-hidden="true" />
            {formatEventDate(event.startsAt)}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-6 border-t border-outline-variant pt-4 sm:flex-col sm:items-end sm:border-0 sm:pt-0">
        <div className="flex flex-col sm:items-end">
          <span className="font-mono text-price-lg font-bold tabular-nums">{formatPrice(booking.totalPrice)}</span>
          <span className="text-body-md text-on-surface-muted">{pluralize(booking.tickets, 'ticket')}</span>
        </div>
        {booking.cancellable && (
          <Button variant="danger-outline" size="sm" onClick={() => onCancel(booking)}>
            Cancel booking
          </Button>
        )}
        {!booking.cancellable && !isCancelled && (
          <span className="flex items-center gap-1.5 text-label-md text-on-surface-muted">
            <Clock className="size-3.5" aria-hidden="true" />
            Event has started
          </span>
        )}
      </div>
    </article>
  );
}

export function BookingCardSkeleton() {
  return (
    <div className="flex h-36 animate-pulse flex-col gap-3 rounded-2xl border border-outline-variant bg-surface p-6">
      <div className="h-5 w-40 rounded-full bg-surface-container" />
      <div className="h-6 w-1/2 rounded-lg bg-surface-container" />
      <div className="h-4 w-2/3 rounded-lg bg-surface-container" />
    </div>
  );
}
