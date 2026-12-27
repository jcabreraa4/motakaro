import { formatDate } from '@workspace/records/utils/dates';

// Sent With Each Message and Never Saved in the Thread
export function describeTurn(timeZone: string, page?: string) {
  const time = `It is ${formatDate(Date.now(), timeZone)} for the user, in ${timeZone}. Days without a year are the next ones, even in another year.`;
  return page ? [time, `The user has the page ${page} of the app open. When it ends in an id, "this" usually means that record.`] : [time];
}
