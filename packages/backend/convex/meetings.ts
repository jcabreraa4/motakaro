import { ConvexError, v } from 'convex/values';

import { api } from './_generated/api';
import type { Id } from './_generated/dataModel';
import { action, internalMutation, mutation, query } from './_generated/server';
import { getClientAuth, verifyAdminAuth, verifyClientAuth } from './auth';
import { cancelBooking, createBooking, listSlots, rescheduleBooking } from './calcom';
import { type Client, type ClientMeeting, type Meeting, meetingsStatus } from './schema';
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

// Undefined Fields Are Not Sent by Convex
function toClient(meeting: Meeting): ClientMeeting {
  const visible = { ...meeting, note: undefined, starred: undefined, attribution: undefined }; // Internal Fields
  return visible;
}

export const list = query({
  args: {
    organizationId: v.optional(v.id('organizations'))
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Return Organization Meetings
    if (args.organizationId) {
      return await ctx.db
        .query('meetings')
        .withIndex('by_organizationId', (q) => q.eq('organizationId', args.organizationId))
        .order('desc')
        .collect();
    }

    // Return Meetings
    return await ctx.db.query('meetings').order('desc').collect();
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

    try {
      // Return Meeting
      if (args.id) {
        return await ctx.db.get(args.id as Id<'meetings'>);
      } else if (args.calcomId) {
        return await ctx.db
          .query('meetings')
          .withIndex('by_calcomId', (q) => q.eq('calcomId', args.calcomId!))
          .first();
      }
    } catch {
      return null;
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
    await createBooking({ ...args, name: `${client.name} ${client.surname}`.trim(), email: client.email, token: await createToken(organizationId) });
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
    await rescheduleBooking(meeting.calcomId, args.start, args.reason);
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
    await cancelBooking(meeting.calcomId, args.reason);
  }
});

// Client Functions

export const clientList = query({
  args: {},
  handler: async (ctx) => {
    // Obtain Identity
    const identity = await getClientAuth(ctx);
    if (!identity) return null;

    // Obtain Organization
    const clerkId = identity.org_id as string;
    if (!clerkId) throw new ConvexError('Organization not found');

    const organization = await ctx.db
      .query('organizations')
      .withIndex('by_clerkId', (q) => q.eq('clerkId', clerkId))
      .first();
    if (!organization) throw new ConvexError('Organization not found');

    // Obtain Meetings
    const meetings = await ctx.db
      .query('meetings')
      .withIndex('by_organizationId', (q) => q.eq('organizationId', organization._id))
      .order('desc')
      .collect();

    // Return Meetings
    return meetings.map(toClient);
  }
});

export const clientGet = query({
  args: {
    id: v.string()
  },
  handler: async (ctx, args) => {
    // Obtain Identity
    const identity = await getClientAuth(ctx);
    if (!identity) return null;

    // Obtain Organization
    const clerkId = identity.org_id as string;
    if (!clerkId) throw new ConvexError('Organization not found');

    const organization = await ctx.db
      .query('organizations')
      .withIndex('by_clerkId', (q) => q.eq('clerkId', clerkId))
      .first();
    if (!organization) throw new ConvexError('Organization not found');

    try {
      // Obtain Meeting
      const meeting = await ctx.db.get(args.id as Id<'meetings'>);
      if (!meeting) return null;

      // Check Access
      if (meeting.organizationId !== organization._id) return null;

      // Return Meeting
      return toClient(meeting);
    } catch {
      return null;
    }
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
    await createBooking({ ...args, name: `${client.name} ${client.surname}`.trim(), email: client.email, token: await createToken(organization._id) });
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
    await rescheduleBooking(meeting.calcomId, args.start, args.reason);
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
    await cancelBooking(meeting.calcomId, args.reason);
  }
});

// Internal Mutations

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
    organizationId: v.optional(v.string())
  },
  handler: async (ctx, { organizationId, ...args }) => {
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
      await ctx.db.insert('meetings', {
        ...args,
        note: '',
        starred: false,
        updated: Date.now(),
        organizationId: organization?._id
      });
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
  }
});
