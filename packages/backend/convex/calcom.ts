import { ConvexError, type Infer } from 'convex/values';

import { env } from './env';
import type { meetingsActor } from './schema';

type MeetingsActor = Infer<typeof meetingsActor>;

// Event Type for Clients, the Landing Uses Its Own
const event = { username: 'jcabreraa4', eventTypeSlug: 'clients' };

async function callApi(path: string, version: string, body?: object) {
  const response = await fetch(`https://api.cal.com/v2/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${env.CALCOM_API_KEY}`, 'cal-api-version': version, 'Content-Type': 'application/json' },
    ...(body ? { body: JSON.stringify(body) } : {})
  });

  // Someone Else Booked It First
  if (response.status === 409) throw new ConvexError('Time not available.');
  if (!response.ok) throw new Error(`Cal.com ${response.status}: ${await response.text()}`);

  return (await response.json()).data;
}

interface SlotsParams {
  start: number;
  end: number;
  calcomId?: string; // Frees Its Own Time When Rescheduling
}

export async function listSlots({ start, end, calcomId }: SlotsParams): Promise<number[]> {
  const params = new URLSearchParams({
    ...event,
    start: new Date(start).toISOString(),
    end: new Date(end).toISOString(),
    ...(calcomId ? { bookingUidToReschedule: calcomId } : {})
  });
  const days: Record<string, { start: string }[]> = await callApi(`slots?${params}`, '2024-09-04');
  return Object.values(days)
    .flat()
    .map((slot) => new Date(slot.start).getTime());
}

interface BookingParams {
  start: number;
  name: string;
  email: string;
  timeZone: string;
  guests: string[];
  message: string;
  token: string;
  actor: MeetingsActor;
}

export async function createBooking({ start, name, email, timeZone, guests, message, token, actor }: BookingParams) {
  await callApi('bookings', '2024-08-13', {
    ...event,
    start: new Date(start).toISOString(),
    attendee: { name, email, timeZone },
    guests,
    metadata: { organization: token, actor },
    ...(message ? { bookingFieldsResponses: { notes: message } } : {})
  });
}

export async function rescheduleBooking(calcomId: string, start: number, reason: string) {
  await callApi(`bookings/${calcomId}/reschedule`, '2024-08-13', { start: new Date(start).toISOString(), ...(reason ? { reschedulingReason: reason } : {}) });
}

export async function cancelBooking(calcomId: string, reason: string) {
  await callApi(`bookings/${calcomId}/cancel`, '2024-08-13', { ...(reason ? { cancellationReason: reason } : {}) });
}
