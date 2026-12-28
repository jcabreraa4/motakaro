import { ConvexError, type Infer, v } from 'convex/values';

import { api, internal } from './_generated/api';
import type { Doc, Id } from './_generated/dataModel';
import { type ActionCtx, type MutationCtx, type QueryCtx, action, query } from './_generated/server';
import { getClientOrganization, verifyAdminAuth, verifyClientAuth } from './auth';
import { cancelBooking, createBooking, listSlots, rescheduleBooking } from './calcom';
import { internalMutation, mutation } from './functions';
import { createNotification } from './notifier';
import { emptyPage, getPage, mapPage, pageArgs, select } from './pages';
import { type Client, type ClientMeeting, type Meeting, meetingsActor, meetingsStatus } from './schema';
import { createToken } from './signer';

// Booking Arguments

const slotsArgs = {
  id: v.optional(v.id('meetings')), // Only When Rescheduling
  start: v.number(),
  end: v.number()
};

const createArgs = {
  start: v.number(),
  timeZone: v.string(),
  guests: v.array(v.string()),
  message: v.string()
};

const rescheduleArgs = {
  id: v.id('meetings'),
  start: v.number(),
  reason: v.string()
};

const cancelArgs = {
  id: v.id('meetings'),
  reason: v.string()
};

// Dates of a Month in the Calendar
const datesRange = v.object({ from: v.number(), to: v.number() });

const nextStatuses = ['scheduled', 'ongoing'] as const;

interface ListArgs {
  range?: Infer<typeof datesRange>;
  organizationId?: Id<'organizations'>; // Empty for All
}

// The Ones of the Range, or Only the Next Ones
async function listMeetings(ctx: QueryCtx, { range, organizationId }: ListArgs) {
  const scope = organizationId ? { organizationId } : {};
  if (range) return await select(ctx, 'meetings', scope, 'start', (q) => q.gte('start', range.from).lt('start', range.to)).collect();

  const meetings = await Promise.all(nextStatuses.map((status) => select(ctx, 'meetings', { ...scope, status }).collect()));
  return meetings.flat();
}

// Undefined Fields Are Not Sent by Convex
function toClient(meeting: Meeting): ClientMeeting {
  const visible = { ...meeting, note: undefined, starred: undefined, attribution: undefined, actor: undefined }; // Internal Fields
  return visible;
}

// Cal.com Does Not Say Who Makes a Change
async function changeMeeting(ctx: ActionCtx, id: Id<'meetings'>, actor: Infer<typeof meetingsActor>, change: () => Promise<void>) {
  await ctx.runMutation(internal.meetings.internalMark, { id, actor });
  try {
    await change();
  } catch (error) {
    await ctx.runMutation(internal.meetings.internalMark, { id });
    throw error;
  }
}

// Notifies the Other Side
async function notifyMeeting(ctx: MutationCtx, meeting: Doc<'meetings'>, change: 'booked' | 'moved' | 'cancelled', actor: Infer<typeof meetingsActor>) {
  // Obtain Organization
  const organization = meeting.organizationId && (await ctx.db.get(meeting.organizationId));
  if (actor === 'admins' && !organization) return;

  // Obtain Texts
  const isWebsite = change === 'booked' && !organization;
  const author = actor === 'admins' ? 'Motakaro' : (organization?.name ?? meeting.attendees[0]);
  const date = new Date(meeting.start).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'Europe/Madrid' });
  const texts = {
    booked: { name: isWebsite ? 'New Website Booking' : 'Meeting Booked', content: `${author} booked a meeting for ${date}.` },
    moved: { name: 'Meeting Moved', content: `${author} moved a meeting to ${date}.` },
    cancelled: { name: 'Meeting Cancelled', content: `${author} cancelled the meeting of ${date}.` }
  };

  // Create Notification
  await createNotification(ctx, {
    ...texts[change],
    starred: isWebsite || change === 'cancelled',
    link: actor === 'admins' ? `/meetings/${meeting._id}` : `/motakaro/meetings/${meeting._id}`,
    organizationId: actor === 'admins' ? meeting.organizationId : undefined
  });
}

export const browse = query({
  args: {
    ...pageArgs,
    status: v.optional(meetingsStatus),
    organizationId: v.optional(v.id('organizations')) // Empty for All
  },
  handler: async (ctx, { status, organizationId, ...args }) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Return Meetings
    return await getPage(ctx, 'meetings', args, { scope: organizationId ? { organizationId } : {}, filter: { status }, order: organizationId ? 'position' : 'starred_position' });
  }
});

export const list = query({
  args: {
    range: v.optional(datesRange),
    clientId: v.optional(v.id('clients')),
    organizationId: v.optional(v.id('organizations'))
  },
  handler: async (ctx, { clientId, ...args }) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Obtain Meetings
    const meetings = await listMeetings(ctx, args);
    if (!clientId) return meetings;

    // Return Client Meetings
    const client = await ctx.db.get(clientId);
    return meetings.filter((meeting) => meeting.attendees.some((email) => email.toLowerCase() === client?.email.toLowerCase()));
  }
});

export const get = query({
  args: {
    id: v.optional(v.string()),
    calcomId: v.optional(v.string())
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Return Meeting
    if (args.id) {
      const id = ctx.db.normalizeId('meetings', args.id);
      return id && (await ctx.db.get(id));
    } else if (args.calcomId) {
      return await ctx.db
        .query('meetings')
        .withIndex('by_calcomId', (q) => q.eq('calcomId', args.calcomId!))
        .first();
    }
  }
});

export const update = mutation({
  args: {
    id: v.id('meetings'),
    note: v.optional(v.string()),
    starred: v.optional(v.boolean()),
    organizationId: v.optional(v.union(v.id('organizations'), v.null())) // Null Removes It
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Obtain Meeting
    const meeting = await ctx.db.get(args.id);
    if (!meeting) throw new ConvexError('Meeting not found');

    // Update Meeting
    await ctx.db.patch(args.id, {
      ...(args.note !== undefined ? { note: args.note } : {}),
      ...(args.starred !== undefined ? { starred: args.starred } : {}),
      ...(args.organizationId !== undefined ? { organizationId: args.organizationId ?? undefined } : {}),
      updated: Date.now()
    });
  }
});

export const slots = action({
  args: slotsArgs,
  handler: async (ctx, { id, ...args }): Promise<number[]> => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Obtain Meeting
    const meeting: Meeting | null | undefined = id && (await ctx.runQuery(api.meetings.get, { id }));
    if (id && !meeting) throw new ConvexError('Meeting not found');

    // Return Slots
    return await listSlots({ ...args, calcomId: meeting?.calcomId });
  }
});

// Cal.com Sends the Changes Back Through the Webhook
export const create = action({
  args: {
    ...createArgs,
    clientId: v.id('clients'),
    organizationId: v.id('organizations')
  },
  handler: async (ctx, { clientId, organizationId, ...args }) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Obtain Client
    const client: Client | null | undefined = await ctx.runQuery(api.clients.get, { id: clientId });
    if (!client) throw new ConvexError('Client not found');

    // Create Booking
    await createBooking({ ...args, name: `${client.name} ${client.surname}`.trim(), email: client.email, token: await createToken(organizationId), actor: 'admins' });
  }
});

export const reschedule = action({
  args: rescheduleArgs,
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Obtain Meeting
    const meeting: Meeting | null | undefined = await ctx.runQuery(api.meetings.get, { id: args.id });
    if (!meeting) throw new ConvexError('Meeting not found');

    // Reschedule Booking
    await changeMeeting(ctx, args.id, 'admins', () => rescheduleBooking(meeting.calcomId, args.start, args.reason));
  }
});

export const cancel = action({
  args: cancelArgs,
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Obtain Meeting
    const meeting: Meeting | null | undefined = await ctx.runQuery(api.meetings.get, { id: args.id });
    if (!meeting) throw new ConvexError('Meeting not found');

    // Cancel Booking
    await changeMeeting(ctx, args.id, 'admins', () => cancelBooking(meeting.calcomId, args.reason));
  }
});

// Client Functions

export const clientBrowse = query({
  args: pageArgs,
  handler: async (ctx, args) => {
    // Obtain Organization
    const organization = await getClientOrganization(ctx);
    if (!organization) return emptyPage;

    // Return Meetings
    const meetings = await getPage(ctx, 'meetings', args, { scope: { organizationId: organization._id }, order: 'position' });
    return await mapPage(meetings, toClient);
  }
});

export const clientList = query({
  args: {
    range: v.optional(datesRange)
  },
  handler: async (ctx, { range }) => {
    // Obtain Organization
    const organization = await getClientOrganization(ctx);
    if (!organization) return null;

    // Return Meetings
    const meetings = await listMeetings(ctx, { range, organizationId: organization._id });
    return meetings.map(toClient);
  }
});

export const clientGet = query({
  args: {
    id: v.string()
  },
  handler: async (ctx, args) => {
    // Obtain Organization
    const organization = await getClientOrganization(ctx);
    if (!organization) return null;

    // Obtain Meeting
    const id = ctx.db.normalizeId('meetings', args.id);
    const meeting = id && (await ctx.db.get(id));
    if (!meeting) return null;

    // Check Access
    if (meeting.organizationId !== organization._id) return null;

    // Return Meeting
    return toClient(meeting);
  }
});

export const clientSlots = action({
  args: slotsArgs,
  handler: async (ctx, { id, ...args }): Promise<number[]> => {
    // Verify Identity
    await verifyClientAuth(ctx);

    // Obtain Meeting
    const meeting: ClientMeeting | null | undefined = id && (await ctx.runQuery(api.meetings.clientGet, { id }));
    if (id && !meeting) throw new ConvexError('Meeting not found');

    // Return Slots
    return await listSlots({ ...args, calcomId: meeting?.calcomId });
  }
});

// Cal.com Sends the Changes Back Through the Webhook
export const clientCreate = action({
  args: createArgs,
  handler: async (ctx, args) => {
    // Verify Identity
    const identity = await verifyClientAuth(ctx);

    // Obtain Client
    const client = await ctx.runQuery(api.clients.clientGet);
    if (!client) throw new ConvexError('Client not found');

    // Obtain Organization
    const organizations = await ctx.runQuery(api.organizations.clientList);
    const organization = organizations?.find((organization) => organization.clerkId === identity.org_id);
    if (!organization) throw new ConvexError('Organization not found');

    // Create Booking
    await createBooking({ ...args, name: `${client.name} ${client.surname}`.trim(), email: client.email, token: await createToken(organization._id), actor: 'clients' });
  }
});

export const clientReschedule = action({
  args: rescheduleArgs,
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyClientAuth(ctx);

    // Obtain Meeting
    const meeting: ClientMeeting | null | undefined = await ctx.runQuery(api.meetings.clientGet, { id: args.id });
    if (!meeting) throw new ConvexError('Meeting not found');

    // Reschedule Booking
    await changeMeeting(ctx, args.id, 'clients', () => rescheduleBooking(meeting.calcomId, args.start, args.reason));
  }
});

export const clientCancel = action({
  args: cancelArgs,
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyClientAuth(ctx);

    // Obtain Meeting
    const meeting: ClientMeeting | null | undefined = await ctx.runQuery(api.meetings.clientGet, { id: args.id });
    if (!meeting) throw new ConvexError('Meeting not found');

    // Cancel Booking
    await changeMeeting(ctx, args.id, 'clients', () => cancelBooking(meeting.calcomId, args.reason));
  }
});

// Internal Mutations

export const internalMark = internalMutation({
  args: {
    id: v.id('meetings'),
    actor: v.optional(meetingsActor)
  },
  handler: async (ctx, args) => {
    // Update Meeting
    await ctx.db.patch(args.id, { actor: args.actor });
  }
});

export const internalUpsert = internalMutation({
  args: {
    calcomId: v.string(),
    name: v.string(),
    link: v.optional(v.string()),
    start: v.number(),
    end: v.number(),
    organizer: v.string(),
    attendees: v.array(v.string()),
    status: meetingsStatus,
    message: v.optional(v.string()),
    website: v.optional(v.string()),
    attribution: v.optional(v.string()),
    organizationId: v.optional(v.string()),
    actor: meetingsActor
  },
  handler: async (ctx, { organizationId, actor, ...args }) => {
    // Obtain Meeting
    const meeting = await ctx.db
      .query('meetings')
      .withIndex('by_calcomId', (q) => q.eq('calcomId', args.calcomId))
      .first();

    if (meeting) {
      // Update Meeting
      await ctx.db.patch(meeting._id, { ...args, updated: Date.now() });
    } else {
      // Obtain Organization
      const id = organizationId ? ctx.db.normalizeId('organizations', organizationId) : null;
      const organization = id && (await ctx.db.get(id));

      // Create Meeting
      const meetingId = await ctx.db.insert('meetings', {
        ...args,
        note: '',
        starred: false,
        updated: Date.now(),
        organizationId: organization?._id
      });

      // Notify Meeting
      await notifyMeeting(ctx, (await ctx.db.get(meetingId))!, 'booked', organization ? actor : 'clients');
    }
  }
});

export const internalUpdate = internalMutation({
  args: {
    calcomId: v.string(),
    status: meetingsStatus,
    rescheduling: v.optional(v.string()),
    cancellation: v.optional(v.string()),
    rejection: v.optional(v.string()),
    newStart: v.optional(v.number()),
    newEnd: v.optional(v.number()),
    newLink: v.optional(v.string()),
    newCalcomId: v.optional(v.string())
  },
  handler: async (ctx, args) => {
    // Obtain Meeting
    const meeting = await ctx.db
      .query('meetings')
      .withIndex('by_calcomId', (q) => q.eq('calcomId', args.calcomId))
      .first();
    if (!meeting) throw new ConvexError('Meeting not found');

    // Update Meeting
    await ctx.db.patch(meeting._id, {
      status: args.status,
      ...(args.rescheduling !== undefined ? { rescheduling: args.rescheduling } : {}),
      ...(args.cancellation !== undefined ? { cancellation: args.cancellation } : {}),
      ...(args.rejection !== undefined ? { rejection: args.rejection } : {}),
      ...(args.newStart !== undefined ? { start: args.newStart } : {}),
      ...(args.newEnd !== undefined ? { end: args.newEnd } : {}),
      ...(args.newLink !== undefined ? { link: args.newLink } : {}),
      ...(args.newCalcomId !== undefined ? { calcomId: args.newCalcomId } : {}),
      updated: Date.now()
    });

    // Obtain Change
    const change = args.newStart !== undefined ? 'moved' : args.status === 'cancelled' && meeting.status !== 'cancelled' ? 'cancelled' : null;
    if (!change) return;

    // Notify Meeting
    await ctx.db.patch(meeting._id, { actor: undefined });
    await notifyMeeting(ctx, (await ctx.db.get(meeting._id))!, change, meeting.actor ?? 'clients'); // Clients Can Also Use the Links of Their Emails
  }
});
