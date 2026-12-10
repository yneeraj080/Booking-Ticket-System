import { Minus, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/**
 * − [n] + control for a whole number between `min` and `max`.
 * Typing is allowed; out-of-range or empty input snaps back into range on blur.
 */
export function QuantityStepper({ value, min = 1, max, onChange, label, id }) {
  const [text, setText] = useState(String(value));

  useEffect(() => setText(String(value)), [value]);

  const commit = (next) => {
    const clamped = clamp(Number.isInteger(next) ? next : min, min, max);
    setText(String(clamped));
    onChange(clamped);
  };

  const handleTyping = (event) => {
    setText(event.target.value);
    const typed = Number(event.target.value);
    // Update the total live while the typed number is valid; otherwise wait for blur.
    if (Number.isInteger(typed) && typed >= min && typed <= max) onChange(typed);
  };

  const stepButton =
    'inline-flex size-11 items-center justify-center text-on-surface transition-colors hover:bg-surface-container disabled:cursor-not-allowed disabled:text-outline disabled:hover:bg-transparent';

  return (
    <div className="inline-flex items-center overflow-hidden rounded-xl border border-outline">
      <button
        type="button"
        className={stepButton}
        aria-label={`Remove a ${label}`}
        disabled={value <= min}
        onClick={() => commit(value - 1)}
      >
        <Minus className="size-4" aria-hidden="true" />
      </button>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        aria-label={`Number of ${label}s`}
        value={text}
        onChange={handleTyping}
        onBlur={() => commit(Number(text))}
        className="h-11 w-16 border-x border-outline text-center font-mono text-title-md font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary/30 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
      />
      <button
        type="button"
        className={stepButton}
        aria-label={`Add a ${label}`}
        disabled={value >= max}
        onClick={() => commit(value + 1)}
      >
        <Plus className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}
