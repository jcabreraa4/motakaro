import { describe, expect, it } from 'vitest';

import { formatDate, parseDate, readTimeZone } from '../utils/dates';

describe('dates', () => {
  it('uses the time zone of the user', () => {
    const date = Date.UTC(2026, 11, 28, 15, 0);
    expect(formatDate(date, 'Europe/Madrid')).toBe('2026-12-28 16:00 Mon');
    expect(formatDate(date, 'America/New_York')).toBe('2026-12-28 10:00 Mon');
  });

  it('returns to the same instant, also in summer', () => {
    expect(parseDate('2026-12-28 16:00', 'Europe/Madrid')).toBe(Date.UTC(2026, 11, 28, 15, 0));
    expect(parseDate('2026-07-28 16:00', 'Europe/Madrid')).toBe(Date.UTC(2026, 6, 28, 14, 0));
    expect(parseDate('2026-12-28', 'Europe/Madrid')).toBe(Date.UTC(2026, 11, 27, 23, 0));
  });

  it('ignores time zones that do not exist', () => {
    expect(readTimeZone('Asia/Tokyo')).toBe('Asia/Tokyo');
    expect(readTimeZone('Nowhere')).toBe('Europe/Madrid');
    expect(readTimeZone(undefined)).toBe('Europe/Madrid');
  });
});
