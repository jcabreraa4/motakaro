import type { Permission } from '@workspace/backend/schema';
import { formatDate } from '@workspace/records/utils/dates';

const permissions: Record<Permission, string> = {
  read: 'The user only allows reading now, so do not create, change, delete, send or generate anything. When they ask for it, tell them that they can change the permission under the message box.',
  ask: 'The user allows every tool now, and the app asks them before when it is needed.',
  full: 'The user allows every tool now without asking them before, so nothing is reviewed. Ask in the chat only when something essential is missing or could be mistaken.'
};

// Sent With Each Message and Never Saved in the Thread
export function describeTurn(timeZone: string, permission: Permission, page?: string) {
  const time = `It is ${formatDate(Date.now(), timeZone)} for the user, in ${timeZone}. Days without a year are the next ones, even in another year.`;
  const location = page && `The user has the page ${page} of the app open. When it ends in an id, "this" usually means that record.`;
  return [time, permissions[permission], ...(location ? [location] : [])];
}
