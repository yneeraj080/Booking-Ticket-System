import { describe, expect, it } from 'vitest';
import {
  formatBookedDate,
  formatEventDate,
  formatPrice,
  fromDateTimeLocalValue,
  isEventStarted,
  pluralize,
  toDateTimeLocalValue,
} from './format.js';

// Tests run in Asia/Kolkata (UTC+5:30), see vite.config.js.

describe('formatPrice', () => {
  it.each([
    [799, '₹799'],
    [1500, '₹1,500'],
    [150000, '₹1,50,000'],
    [49.99, '₹49.99'],
    [1500.5, '₹1,500.50'],
    [0, '₹0'],
  ])('formats %s as %s', (amount, expected) => {
    expect(formatPrice(amount)).toBe(expected);
  });
});

describe('formatEventDate', () => {
  const now = new Date('2026-12-10T10:00:00Z');

  it('shows weekday, day, month and time for dates this year', () => {
    expect(formatEventDate('2026-12-14T14:30:00.000Z', now)).toBe('Mon, 14 Dec, 8:00 PM');
  });

  it('adds the year when the event is in a different year', () => {
    expect(formatEventDate('2027-01-14T10:30:00.000Z', now)).toBe('Thu, 14 Jan 2027, 4:00 PM');
  });
});

describe('formatBookedDate', () => {
  it('formats as DD Mon YYYY', () => {
    expect(formatBookedDate('2026-12-01T05:00:00.000Z')).toBe('01 Dec 2026');
  });
});

describe('datetime-local conversion', () => {
  it('turns an ISO date into a local datetime-local input value', () => {
    expect(toDateTimeLocalValue('2026-12-14T14:30:00.000Z')).toBe('2026-12-14T20:00');
  });

  it('turns a datetime-local value back into an ISO string', () => {
    expect(fromDateTimeLocalValue('2026-12-14T20:00')).toBe('2026-12-14T14:30:00.000Z');
  });

  it('returns an empty value for missing input', () => {
    expect(toDateTimeLocalValue(null)).toBe('');
    expect(fromDateTimeLocalValue('')).toBeUndefined();
  });
});

describe('isEventStarted', () => {
  const now = new Date('2026-12-10T10:00:00Z');

  it('is false for a future event', () => {
    expect(isEventStarted({ startsAt: '2026-12-10T10:00:01Z' }, now)).toBe(false);
  });

  it('is true once the start time is reached', () => {
    expect(isEventStarted({ startsAt: '2026-12-10T10:00:00Z' }, now)).toBe(true);
  });
});

describe('pluralize', () => {
  it('uses the singular for one and the plural otherwise', () => {
    expect(pluralize(1, 'ticket')).toBe('1 ticket');
    expect(pluralize(3, 'ticket')).toBe('3 tickets');
    expect(pluralize(1000, 'seat')).toBe('1,000 seats');
  });
});
