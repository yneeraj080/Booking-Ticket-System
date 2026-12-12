const rupeeFormatter = (fractionDigits) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });

const WHOLE_RUPEES = rupeeFormatter(0);
const RUPEES_AND_PAISE = rupeeFormatter(2);

export function formatPrice(amount) {
  const value = Number(amount);
  return (Number.isInteger(value) ? WHOLE_RUPEES : RUPEES_AND_PAISE).format(value);
}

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

export function formatEventDate(value, now = new Date()) {
  const { weekday, day, month, year, hour, minute, dayPeriod } = dateParts(value);
  const sameYear = new Date(value).getFullYear() === now.getFullYear();
  return `${weekday}, ${day} ${month}${sameYear ? '' : ` ${year}`}, ${hour}:${minute} ${dayPeriod}`;
}

export function formatBookedDate(value) {
  const { day, month, year } = dateParts(value);
  return `${day} ${month} ${year}`;
}

const pad = (number) => String(number).padStart(2, '0');

export function toDateTimeLocalValue(value) {
  if (!value) return '';
  const date = new Date(value);
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}`
  );
}

export function fromDateTimeLocalValue(value) {
  if (!value) return undefined;
  return new Date(value).toISOString();
}

export function isEventStarted(event, now = new Date()) {
  return new Date(event.startsAt) <= now;
}

export function pluralize(count, word) {
  return `${count.toLocaleString('en-IN')} ${count === 1 ? word : `${word}s`}`;
}
