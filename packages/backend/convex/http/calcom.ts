import { internal } from '../_generated/api';
import { httpAction } from '../_generated/server';
import { signText, verifyToken } from '../signer';

type CalcomTrigger = 'BOOKING_CREATED' | 'BOOKING_RESCHEDULED' | 'BOOKING_CANCELLED' | 'BOOKING_REJECTED' | 'MEETING_STARTED' | 'MEETING_ENDED';

// Calcom Sync (/calcom-sync)

export const calcomSync = httpAction(async (ctx, request) => {
  // Obtain Body
  const body = await request.text();

  // Verify Request
  const signature = request.headers.get('X-Cal-Signature-256');
  if (signature !== (await signText(body))) {
    return new Response('Invalid signature', { status: 401 });
  }

  // Extract Data
  const event = JSON.parse(body);
  const trigger = event.triggerEvent as CalcomTrigger;
  const payload = event.payload;

  // Booking Events
  if (trigger === 'BOOKING_CREATED') {
    await ctx.runMutation(internal.meetings.internalUpsert, {
      calcomId: payload.uid,
      name: payload.title,
      message: payload.responses?.notes?.value,
      link: payload.metadata?.videoCallUrl ?? payload.videoCallData?.url,
      start: new Date(payload.startTime).getTime(),
      end: new Date(payload.endTime).getTime(),
      organizer: payload.organizer.email,
      attendees: payload.attendees.map((a: { email: string }) => a.email),
      status: 'scheduled',
      website: payload.responses?.website?.value,
      attribution: payload.responses?.attribution?.value,
      organizationId: await verifyToken(payload.metadata?.organization),
      actor: payload.metadata?.actor === 'admins' ? 'admins' : 'clients'
    });
  } else if (trigger === 'BOOKING_RESCHEDULED') {
    await ctx.runMutation(internal.meetings.internalUpdate, {
      calcomId: payload.rescheduleUid ?? payload.uid,
      status: 'scheduled',
      rescheduling: payload.responses?.rescheduleReason?.value,
      newStart: new Date(payload.startTime).getTime(),
      newEnd: new Date(payload.endTime).getTime(),
      newLink: payload.metadata?.videoCallUrl ?? payload.videoCallData?.url,
      newCalcomId: payload.uid
    });
  } else if (trigger === 'BOOKING_CANCELLED') {
    await ctx.runMutation(internal.meetings.internalUpdate, {
      calcomId: payload.uid,
      status: 'cancelled',
      cancellation: payload.cancellationReason
    });
  } else if (trigger === 'BOOKING_REJECTED') {
    await ctx.runMutation(internal.meetings.internalUpdate, {
      calcomId: payload.uid,
      status: 'rejected',
      rejection: payload.rejectionReason
    });
  } else if (trigger === 'MEETING_STARTED') {
    await ctx.runMutation(internal.meetings.internalUpdate, {
      calcomId: event.uid,
      status: 'ongoing'
    });
  } else if (trigger === 'MEETING_ENDED') {
    await ctx.runMutation(internal.meetings.internalUpdate, {
      calcomId: event.uid,
      status: 'finished'
    });
  }

  // Return Success
  return new Response(null, { status: 200 });
});
