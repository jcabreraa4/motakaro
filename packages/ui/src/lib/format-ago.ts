import { differenceInDays, differenceInMinutes, format, formatDistanceToNowStrict } from 'date-fns';

// In Words the Last Week
export function formatAgo(date: number) {
  if (differenceInMinutes(Date.now(), date) < 1) return 'Just now';
  if (differenceInDays(Date.now(), date) < 7) return formatDistanceToNowStrict(date, { addSuffix: true });
  return format(date, 'MMM dd, yyyy');
}
