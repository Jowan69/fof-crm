/**
 * Helpers for round-tripping `<input type="date">` values without the
 * classic UTC-parsing shift: `new Date("2026-08-19")` is parsed as UTC
 * midnight, which lands on the *previous* local calendar day for any
 * timezone behind UTC, and `new Date().toISOString().slice(0, 10)` reads
 * back the UTC date instead of the local one - both silently off-by-one
 * outside UTC+0-ish timezones. Always go through these instead of doing
 * the conversion inline.
 */

/** Format a Date (or ISO string) as the `YYYY-MM-DD` a date input expects, in local time. */
export function toDateInputValue(value: Date | string = new Date()): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Parse a date input's `YYYY-MM-DD` value as local midnight, then return its ISO string. */
export function fromDateInputValue(value: string): string {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day).toISOString();
}
