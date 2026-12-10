/**
 * Display formatting shared across the app. Formats follow the StagePass design spec:
 * prices like "₹1,500" (Indian digit grouping) and dates like "Mon, 14 Dec, 8:00 PM".
 */

const rupeeFormatter = (fractionDigits) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });

const WHOLE_RUPEES = rupeeFormatter(0);
const RUPEES_AND_PAISE = rupeeFormatter(2);

/** "₹1,500" for whole amounts, "₹49.99" / "₹1,500.50" otherwise. */
export function formatPrice(amount) {
  const value = Number(amount);
  return (Number.isInteger(value) ? WHOLE_RUPEES : RUPEES_AND_PAISE).format(value);
}

// en-US gives stable short names ("Sep", not "Sept") and "AM/PM"; we assemble the order ourselves.
const DATE_PARTS = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
});

function dateParts(value) {
  const parts = DATE_PARTS.formatToParts(new Date(value));
  return Object.fromEntries(parts.map(({ type, value: part }) => [type, part]));
}

/** "Mon, 14 Dec, 8:00 PM", or "Thu, 14 Jan 2027, 4:00 PM" when not in the current year. */
export function formatEventDate(value, now = new Date()) {
  const { weekday, day, month, year, hour, minute, dayPeriod } = dateParts(value);
  const sameYear = new Date(value).getFullYear() === now.getFullYear();
  return `${weekday}, ${day} ${month}${sameYear ? '' : ` ${year}`}, ${hour}:${minute} ${dayPeriod}`;
}

/** "01 Dec 2026". */
export function formatBookedDate(value) {
  const { day, month, year } = dateParts(value);
  return `${day} ${month} ${year}`;
}

const pad = (number) => String(number).padStart(2, '0');

/** ISO string -> value for an <input type="datetime-local"> in the user's timezone. */
export function toDateTimeLocalValue(value) {
  if (!value) return '';
  const date = new Date(value);
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}`
  );
}

/** datetime-local value (local time) -> ISO string for the API; undefined when empty. */
export function fromDateTimeLocalValue(value) {
  if (!value) return undefined;
  return new Date(value).toISOString();
}

/** An event can no longer be booked once its start time has been reached. */
export function isEventStarted(event, now = new Date()) {
  return new Date(event.startsAt) <= now;
}

/** "1 ticket", "3 tickets", "1,000 seats". */
export function pluralize(count, word) {
  return `${count.toLocaleString('en-IN')} ${count === 1 ? word : `${word}s`}`;
}
