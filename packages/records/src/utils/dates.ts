import { TZDate } from '@date-fns/tz';
import { format } from 'date-fns';

// Dates as the User Sees
export const datePattern = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/;
export const dayPattern = /^\d{4}-\d{2}-\d{2}$/;

export function formatDate(date: number, timeZone: string) {
  return format(new TZDate(date, timeZone), 'yyyy-MM-dd HH:mm EEE');
}

export function parseDate(date: string, timeZone: string) {
  const [year, month, day, hours, minutes] = date.split(/\D/).map(Number);
  return new TZDate(year!, month! - 1, day!, hours ?? 0, minutes ?? 0, timeZone).getTime();
}

// Sent by the Browser
export function readTimeZone(timeZone: unknown) {
  try {
    return new Intl.DateTimeFormat('en-US', { timeZone: String(timeZone) }).resolvedOptions().timeZone;
  } catch {
    return 'Europe/Madrid';
  }
}
