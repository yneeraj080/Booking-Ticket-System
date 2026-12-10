import { CalendarDays, MapPin } from 'lucide-react';
import { useId, useState } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { useBookTickets } from '../../hooks/useBookings.js';
import { formatEventDate, formatPrice, pluralize } from '../../utils/format.js';
import { Alert } from '../ui/Alert.jsx';
import { Button } from '../ui/Button.jsx';
import { Modal } from '../ui/Modal.jsx';
import { QuantityStepper } from '../ui/QuantityStepper.jsx';

/** Choose how many tickets to book for `event`, see the total, and confirm. */
export function BookingModal({ event, onClose }) {
  const stepperId = useId();
  const showToast = useToast();
  const booking = useBookTickets();
  const [tickets, setTickets] = useState(1);

  const changeTickets = (count) => {
    setTickets(count);
    booking.reset(); // An old error no longer applies to the new quantity.
  };

  const confirm = () =>
    booking.mutate(
      { eventId: event.id, tickets },
      {
        onSuccess: (created) => {
          showToast(`Booking confirmed! ${pluralize(created.tickets, 'ticket')} for ${event.name}`);
          onClose();
        },
      },
    );

  return (
    <Modal
      title="Book tickets"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button loading={booking.isPending} onClick={confirm}>
            Confirm booking
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-2">
        <h3 className="text-title-md font-semibold">{event.name}</h3>
        <p className="flex items-center gap-2 text-body-md text-on-surface-muted">
          <CalendarDays className="size-4" aria-hidden="true" />
          {formatEventDate(event.startsAt)}
        </p>
        <p className="flex items-center gap-2 text-body-md text-on-surface-muted">
          <MapPin className="size-4" aria-hidden="true" />
          {event.venue}
        </p>
      </div>

      {booking.error && <Alert>{booking.error.message}</Alert>}

      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <label htmlFor={stepperId} className="text-label-lg font-semibold">
            Tickets
          </label>
          <span className="text-body-md text-on-surface-muted">
            {pluralize(event.seatsAvailable, 'seat')} available
          </span>
        </div>
        <QuantityStepper
          id={stepperId}
          label="ticket"
          value={tickets}
          min={1}
          max={event.seatsAvailable}
          onChange={changeTickets}
        />
      </div>

      <dl className="flex flex-col gap-3 rounded-xl bg-surface-background p-4">
        <div className="flex justify-between text-body-md text-on-surface-muted">
          <dt>
            {formatPrice(event.ticketPrice)} × {pluralize(tickets, 'ticket')}
          </dt>
          <dd className="font-mono tabular-nums">{formatPrice(event.ticketPrice * tickets)}</dd>
        </div>
        <div className="flex items-baseline justify-between border-t border-outline-variant pt-3">
          <dt className="text-title-md font-semibold">Total</dt>
          <dd>
            <output aria-label="Total price" className="font-mono text-price-lg font-bold tabular-nums">
              {formatPrice(event.ticketPrice * tickets)}
            </output>
          </dd>
        </div>
      </dl>
    </Modal>
  );
}
