import { useState } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { useAddSeats } from '../../hooks/useEvents.js';
import { pluralize } from '../../utils/format.js';
import { Button } from '../ui/Button.jsx';

/** Inline "[ n ] Add" control in an admin table row. */
export function AddSeatsControl({ event }) {
  const [seats, setSeats] = useState('');
  const addSeats = useAddSeats();
  const showToast = useToast();
  const count = Number(seats);
  const valid = seats !== '' && Number.isInteger(count) && count >= 1;

  const submit = (formEvent) => {
    formEvent.preventDefault();
    addSeats.mutate(
      { id: event.id, seats: count },
      {
        onSuccess: () => {
          showToast(`Added ${pluralize(count, 'seat')} to ${event.name}`);
          setSeats('');
        },
        onError: (error) => showToast(error.message, { tone: 'error' }),
      },
    );
  };

  return (
    <form onSubmit={submit} className="flex items-center gap-1.5">
      <input
        type="number"
        min="1"
        step="1"
        placeholder="+ seats"
        aria-label={`Seats to add to ${event.name}`}
        value={seats}
        onChange={(changeEvent) => setSeats(changeEvent.target.value)}
        className="h-9 w-20 rounded-lg border border-outline bg-surface px-2 font-mono text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
      />
      <Button
        type="submit"
        size="sm"
        variant="secondary"
        disabled={!valid}
        loading={addSeats.isPending}
        aria-label={`Add seats to ${event.name}`}
      >
        Add
      </Button>
    </form>
  );
}
