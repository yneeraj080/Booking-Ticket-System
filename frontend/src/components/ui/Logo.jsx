import { Ticket } from 'lucide-react';

/** StagePass wordmark: ticket glyph in an indigo tile. */
export function Logo({ inverted = false }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span
        className={`inline-flex size-9 items-center justify-center rounded-xl ${
          inverted ? 'bg-white/15 text-white' : 'bg-primary text-on-primary'
        }`}
      >
        <Ticket className="size-5" aria-hidden="true" />
      </span>
      <span className={`text-title-lg font-bold tracking-tight ${inverted ? 'text-white' : 'text-on-surface'}`}>
        StagePass
      </span>
    </span>
  );
}
