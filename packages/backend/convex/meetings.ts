import { ConvexError, type Infer, v } from 'convex/values';

import { isNext } from '@workspace/meetings/utils/is-next';

import { api, internal } from './_generated/api';
import type { Doc, Id } from './_generated/dataModel';
import { type ActionCtx, type MutationCtx, type QueryCtx, internalQuery } from './_generated/server';
import { adminAction, adminMutation, adminQuery, clientAction, clientQuery, internalMutation } from './functions';
import { listRecordings, obtainTranscript } from './recordings';
import { type Meeting, meetingsActor, meetingsStatus } from './schema';
import { cancelBooking, createBooking, listSlots, rescheduleBooking } from './services/calcom';
import { findRepeated, formatFields } from './utils/crm';
import { createNotification } from './utils/notifier';
import { emptyPage, getPage, mapPage, pageArgs } from './utils/pages';
import { getClientRecord, getRecord, pickFields, verifyMeeting, verifyRecord } from './utils/records';
import { createToken } from './utils/signer';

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

// Dates of a Month
const datesRange = v.object({ from: v.number(), to: v.number() });

const nextStatuses = ['scheduled', 'ongoing'] as const;

// Every Organization by Default

async function listRange(ctx: QueryCtx, { from, to }: Infer<typeof datesRange>, organizationId?: Id<'organizations'>) {
  const query = ctx.db.query('meetings');
  if (!organizationId) return await query.withIndex('by_start', (q) => q.gte('start', from).lt('start', to)).collect();
  return await query.withIndex('by_organizationId_start', (q) => q.eq('organizationId', organizationId).gte('start', from).lt('start', to)).collect();
}

async function listStatus(ctx: QueryCtx, status: Meeting['status'], organizationId?: Id<'organizations'>) {
  const query = ctx.db.query('meetings');
  if (!organizationId) return await query.withIndex('by_status', (q) => q.eq('status', status)).collect();
  return await query.withIndex('by_organizationId_status', (q) => q.eq('organizationId', organizationId).eq('status', status)).collect();
}

interface ListArgs {
  range?: Infer<typeof datesRange>; // Empty for the Next Ones
  organizationId?: Id<'organizations'>;
}

async function listMeetings(ctx: QueryCtx, { range, organizationId }: ListArgs) {
  if (range) return await listRange(ctx, range, organizationId);
  const meetings = await Promise.all(nextStatuses.map((status) => listStatus(ctx, status, organizationId)));
  return meetings.flat();
}

// Fields for Clients
function toClient(meeting: Meeting) {
  return pickFields(meeting, ['_id', '_creationTime', 'calcomId', 'name', 'start', 'end', 'organizer', 'attendees', 'status', 'link', 'message', 'website', 'rescheduling', 'cancellation', 'rejection', 'updated']);
}

export type ClientMeeting = ReturnType<typeof toClient>;

// Remember the Actor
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

// Booked Before Being Known
async function saveProspect(ctx: MutationCtx, guest: string, address = '') {
  // Check Guest
  const { email } = formatFields({ email: address });
  if (!email) return;
  const client = await ctx.db
    .query('clients')
    .withIndex('by_email', (q) => q.eq('email', email))
    .first();
  if (client || (await findRepeated(ctx, 'people', undefined, { email }))) return; // Their Page Already Shows It

  // Create Prospect
  const [name, ...surname] = guest.trim().split(/\s+/);
  await ctx.db.insert('people', { name: name || email.split('@')[0]!, surname: surname.join(' '), email, note: '', status: 'meeting', source: 'website', starred: false, updated: Date.now() });
}

export const browse = adminQuery({
  args: {
    ...pageArgs,
    status: v.optional(meetingsStatus),
    organizationId: v.optional(v.id('organizations')) // Empty for All
  },
  handler: async (ctx, { status, organizationId, ...args }) => {
    // Return Meetings
    return await getPage(ctx, 'meetings', args, { scope: organizationId ? { organizationId } : {}, filter: { status }, order: organizationId ? 'position' : 'starred_position' });
  }
});

export const list = adminQuery({
  args: {
    range: v.optional(datesRange),
    clientId: v.optional(v.id('clients')), // Only from Older Apps
    organizationId: v.optional(v.id('organizations'))
  },
  handler: async (ctx, { clientId, ...args }) => {
    // Obtain Meetings
    const meetings = await listMeetings(ctx, args);
    if (!clientId) return meetings;

    // Return Client Meetings
    const client = await ctx.db.get(clientId);
    return meetings.filter((meeting) => meeting.attendees.some((email) => email.toLowerCase() === client?.email.toLowerCase()));
  }
});

export const get = adminQuery({
  args: {
    id: v.optional(v.string()),
    calcomId: v.optional(v.string())
  },
  handler: async (ctx, args) => {
    // Obtain Meeting
    const meeting = args.id
      ? await getRecord(ctx, 'meetings', args.id)
      : args.calcomId
        ? await ctx.db
            .query('meetings')
            .withIndex('by_calcomId', (q) => q.eq('calcomId', args.calcomId!))
            .first()
        : null;

    // Return Meeting
    return meeting && { ...meeting, transcript: await obtainTranscript(ctx, meeting._id), recordings: await listRecordings(ctx, meeting._id) };
  }
});

export const update = adminMutation({
  args: {
    id: v.id('meetings'),
    name: v.optional(v.string()),
    note: v.optional(v.string()),
    starred: v.optional(v.boolean()),
    organizationId: v.optional(v.union(v.id('organizations'), v.null())) // Null Removes It
  },
  handler: async (ctx, { id, organizationId, ...args }) => {
    // Verify Meeting
    await verifyRecord(ctx, 'meetings', id);

    // Update Meeting
    await ctx.db.patch(id, {
      ...args,
      ...(organizationId !== undefined ? { organizationId: organizationId ?? undefined } : {}),
      updated: Date.now()
    });
  }
});

export const slots = adminAction({
  args: slotsArgs,
  handler: async (ctx, { id, ...args }): Promise<number[]> => {
    // Obtain Meeting
    const meeting: Meeting | null | undefined = id && (await ctx.runQuery(api.meetings.get, { id }));
    if (id && !meeting) throw new ConvexError('Meeting not found');

    // Return Slots
    return await listSlots({ ...args, calcomId: meeting?.calcomId });
  }
});

// Synced by Webhook
export const create = adminAction({
  args: {
    ...createArgs,
    clientId: v.optional(v.id('clients')), // Only from Older Apps
    organizationId: v.optional(v.id('organizations')) // Empty for People from Outside
  },
  handler: async (ctx, { clientId, organizationId, ...args }) => {
    // Obtain Guests
    const client: { email: string } | null | undefined = clientId && (await ctx.runQuery(api.clients.get, { id: clientId }));
    const emails = [client?.email, ...args.guests].map((email) => email?.trim().toLowerCase()).filter((email) => !!email);
    const [email, ...guests] = [...new Set(emails)] as string[];
    if (!email) throw new ConvexError('Add a guest first.');

    // Create Booking
    const name: string = await ctx.runQuery(internal.meetings.internalName, { email });
    await createBooking({ ...args, guests, name, email, token: await createToken(organizationId ?? 'motakaro'), actor: 'admins' });
  }
});

export const reschedule = adminAction({
  args: rescheduleArgs,
  handler: async (ctx, args) => {
    // Obtain Meeting
    const meeting: Meeting | null | undefined = await ctx.runQuery(api.meetings.get, { id: args.id });
    if (!meeting) throw new ConvexError('Meeting not found');

    // Reschedule Booking
    await changeMeeting(ctx, args.id, 'admins', () => rescheduleBooking(meeting.calcomId, args.start, args.reason));
  }
});

export const cancel = adminAction({
  args: cancelArgs,
  handler: async (ctx, args) => {
    // Obtain Meeting
    const meeting: Meeting | null | undefined = await ctx.runQuery(api.meetings.get, { id: args.id });
    if (!meeting) throw new ConvexError('Meeting not found');

    // Cancel Booking
    await changeMeeting(ctx, args.id, 'admins', () => cancelBooking(meeting.calcomId, args.reason));
  }
});

// Client Functions

export const clientBrowse = clientQuery({
  args: pageArgs,
  handler: async (ctx, args) => {
    if (!ctx.organization) return emptyPage;

    // Return Meetings
    const meetings = await getPage(ctx, 'meetings', args, { scope: { organizationId: ctx.organization._id }, order: 'position' });
    return await mapPage(meetings, toClient);
  }
});

export const clientList = clientQuery({
  args: {
    range: v.optional(datesRange)
  },
  handler: async (ctx, { range }) => {
    if (!ctx.organization) return null;

    // Return Meetings
    const meetings = await listMeetings(ctx, { range, organizationId: ctx.organization._id });
    return meetings.map(toClient);
  }
});

export const clientGet = clientQuery({
  args: {
    id: v.string()
  },
  handler: async (ctx, args) => {
    // Obtain Meeting
    const meeting = await getClientRecord(ctx, 'meetings', args.id);

    // Return Meeting
    return meeting && { ...toClient(meeting), transcript: await obtainTranscript(ctx, meeting._id), recordings: await listRecordings(ctx, meeting._id) };
  }
});

export const clientSlots = clientAction({
  args: slotsArgs,
  handler: async (ctx, { id, ...args }): Promise<number[]> => {
    // Obtain Meeting
    const meeting: ClientMeeting | null | undefined = id && (await ctx.runQuery(api.meetings.clientGet, { id }));
    if (id && !meeting) throw new ConvexError('Meeting not found');

    // Return Slots
    return await listSlots({ ...args, calcomId: meeting?.calcomId });
  }
});

// Synced by Webhook
export const clientCreate = clientAction({
  args: createArgs,
  handler: async (ctx, args) => {
    // Obtain Client
    const client = await ctx.runQuery(api.clients.clientGet);
    if (!client) throw new ConvexError('Client not found');

    // Obtain Organization
    const organizations = await ctx.runQuery(api.organizations.clientList);
    const organization = organizations?.find((organization) => organization.clerkId === ctx.identity.org_id);
    if (!organization) throw new ConvexError('Organization not found');

    // Create Booking
    await createBooking({ ...args, name: `${client.name} ${client.surname}`.trim(), email: client.email, token: await createToken(organization._id), actor: 'clients' });
  }
});

export const clientReschedule = clientAction({
  args: rescheduleArgs,
  handler: async (ctx, args) => {
    // Obtain Meeting
    const meeting: ClientMeeting | null | undefined = await ctx.runQuery(api.meetings.clientGet, { id: args.id });
    if (!meeting) throw new ConvexError('Meeting not found');

    // Reschedule Booking
    await changeMeeting(ctx, args.id, 'clients', () => rescheduleBooking(meeting.calcomId, args.start, args.reason));
  }
});

export const clientCancel = clientAction({
  args: cancelArgs,
  handler: async (ctx, args) => {
    // Obtain Meeting
    const meeting: ClientMeeting | null | undefined = await ctx.runQuery(api.meetings.clientGet, { id: args.id });
    if (!meeting) throw new ConvexError('Meeting not found');

    // Cancel Booking
    await changeMeeting(ctx, args.id, 'clients', () => cancelBooking(meeting.calcomId, args.reason));
  }
});

// Internal Functions

// Client, Person of the CRM or Email
export const internalName = internalQuery({
  args: {
    email: v.string()
  },
  handler: async (ctx, { email }) => {
    // Obtain Guest
    const client = await ctx.db
      .query('clients')
      .withIndex('by_email', (q) => q.eq('email', email))
      .first();
    const person = await ctx.db
      .query('people')
      .withIndex('by_organizationId_email', (q) => q.eq('organizationId', undefined).eq('email', email))
      .first();

    // Return Name
    const guest = client ?? person;
    return guest ? `${guest.name} ${guest.surname}`.trim() : email.split('@')[0]!;
  }
});

// Never Goes Back
async function advanceProspects(ctx: MutationCtx, attendees: string[]) {
  for (const email of attendees) {
    const person = await ctx.db
      .query('people')
      .withIndex('by_organizationId_email', (q) => q.eq('organizationId', undefined).eq('email', email.toLowerCase()))
      .first();
    if (person && ['new', 'contacted', 'interested'].includes(person.status)) await ctx.db.patch(person._id, { status: 'meeting', updated: Date.now() });
  }
}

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
    guest: v.string(), // Name of the First Attendee
    actor: meetingsActor
  },
  handler: async (ctx, { name, organizationId, guest, actor, ...args }) => {
    // Obtain Meeting
    const meeting = await ctx.db
      .query('meetings')
      .withIndex('by_calcomId', (q) => q.eq('calcomId', args.calcomId))
      .first();

    if (meeting) {
      // Update Without Name
      await ctx.db.patch(meeting._id, { ...args, updated: Date.now() });
    } else {
      // Obtain Organization
      const id = organizationId ? ctx.db.normalizeId('organizations', organizationId) : null;
      const organization = id && (await ctx.db.get(id));

      // Create Meeting
      const meetingId = await ctx.db.insert('meetings', {
        ...args,
        name,
        note: '',
        starred: false,
        updated: Date.now(),
        organizationId: organization?._id
      });

      // Save Prospects
      if (!organizationId) await saveProspect(ctx, guest, args.attendees[0]); // Booked in the Landing
      if (!organization && isNext(args)) await advanceProspects(ctx, args.attendees);

      // Notify Meeting
      await notifyMeeting(ctx, (await ctx.db.get(meetingId))!, 'booked', organizationId ? actor : 'clients'); // Proved by Its Token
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
    start: v.optional(v.number()),
    end: v.optional(v.number()),
    link: v.optional(v.string()),
    newCalcomId: v.optional(v.string()) // Changes When Moved
  },
  handler: async (ctx, { calcomId, newCalcomId = calcomId, ...args }) => {
    // Obtain Meeting
    const meeting = await verifyMeeting(ctx, calcomId);

    // Update Meeting
    await ctx.db.patch(meeting._id, { ...args, calcomId: newCalcomId, updated: Date.now() });

    // Obtain Change
    const change = args.start !== undefined ? 'moved' : args.status === 'cancelled' && meeting.status !== 'cancelled' ? 'cancelled' : null;
    if (!change) return;

    // Notify Meeting
    await ctx.db.patch(meeting._id, { actor: undefined });
    await notifyMeeting(ctx, (await ctx.db.get(meeting._id))!, change, meeting.actor ?? 'clients'); // Clients Use Emails
  }
});
