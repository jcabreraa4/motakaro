import { ConvexError, v } from 'convex/values';

import type { Id } from './_generated/dataModel';
import { type MutationCtx, type QueryCtx, query } from './_generated/server';
import { getClientOrganization, verifyAdminAuth, verifyClientOrganization } from './auth';
import { mutation } from './functions';
import { emptyPage, getPage, pageArgs, select } from './pages';
import { notificationsKind } from './schema';

const maxRecent = 8;

const kindFilters = { unread: { read: false }, important: { starred: true } };

function listRecent(ctx: QueryCtx, organizationId?: Id<'organizations'>) {
  return select(ctx, 'notifications', { organizationId }).order('desc').take(maxRecent);
}

async function hasUnread(ctx: QueryCtx, organizationId?: Id<'organizations'>) {
  return !!(await select(ctx, 'notifications', { organizationId, read: false }).first());
}

async function readNotifications(ctx: MutationCtx, organizationId?: Id<'organizations'>) {
  const unread = await select(ctx, 'notifications', { organizationId, read: false }).collect();
  await Promise.all(unread.map((notification) => ctx.db.patch(notification._id, { read: true, updated: Date.now() })));
}

export const browse = query({
  args: {
    ...pageArgs,
    kind: v.optional(notificationsKind)
  },
  handler: async (ctx, { kind, ...args }) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Return Notifications of Motakaro
    return await getPage(ctx, 'notifications', args, { scope: { organizationId: undefined }, filter: kind && kindFilters[kind], order: '_creationTime' });
  }
});

// Only the Recent Ones
export const list = query({
  args: {},
  handler: async (ctx) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Return Notifications
    return await listRecent(ctx);
  }
});

// Returns If There Are Notifications to Read
export const check = query({
  args: {},
  handler: async (ctx) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Return Unread
    return await hasUnread(ctx);
  }
});

export const get = query({
  args: {
    id: v.string()
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Return Notification
    const id = ctx.db.normalizeId('notifications', args.id);
    return id && (await ctx.db.get(id));
  }
});

export const update = mutation({
  args: {
    id: v.id('notifications'),
    read: v.optional(v.boolean())
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Obtain Notification
    const notification = await ctx.db.get(args.id);
    if (!notification) throw new ConvexError('Notification not found');

    // Update Notification
    await ctx.db.patch(args.id, {
      ...(args.read !== undefined ? { read: args.read } : {}),
      updated: Date.now()
    });
  }
});

export const read = mutation({
  args: {},
  handler: async (ctx) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Read Notifications
    await readNotifications(ctx);
  }
});

// Client Functions

export const clientBrowse = query({
  args: {
    ...pageArgs,
    kind: v.optional(notificationsKind)
  },
  handler: async (ctx, { kind, ...args }) => {
    // Obtain Organization
    const organization = await getClientOrganization(ctx);
    if (!organization) return emptyPage;

    // Return Notifications
    return await getPage(ctx, 'notifications', args, { scope: { organizationId: organization._id }, filter: kind && kindFilters[kind], order: '_creationTime' });
  }
});

// Only the Recent Ones
export const clientList = query({
  args: {},
  handler: async (ctx) => {
    // Obtain Organization
    const organization = await getClientOrganization(ctx);
    if (!organization) return null;

    // Return Notifications
    return await listRecent(ctx, organization._id);
  }
});

// Returns If There Are Notifications to Read
export const clientCheck = query({
  args: {},
  handler: async (ctx) => {
    // Obtain Organization
    const organization = await getClientOrganization(ctx);
    if (!organization) return false;

    // Return Unread
    return await hasUnread(ctx, organization._id);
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

    // Obtain Notification
    const id = ctx.db.normalizeId('notifications', args.id);
    const notification = id && (await ctx.db.get(id));

    // Return Notification
    return notification?.organizationId === organization._id ? notification : null;
  }
});

export const clientUpdate = mutation({
  args: {
    id: v.id('notifications'),
    read: v.optional(v.boolean())
  },
  handler: async (ctx, args) => {
    // Verify Organization
    const organization = await verifyClientOrganization(ctx);

    // Obtain Notification
    const notification = await ctx.db.get(args.id);
    if (!notification) throw new ConvexError('Notification not found');

    // Check Ownership
    if (notification.organizationId !== organization._id) {
      throw new ConvexError('Unauthorized');
    }

    // Update Notification
    await ctx.db.patch(args.id, {
      ...(args.read !== undefined ? { read: args.read } : {}),
      updated: Date.now()
    });
  }
});

export const clientRead = mutation({
  args: {},
  handler: async (ctx) => {
    // Verify Organization
    const organization = await verifyClientOrganization(ctx);

    // Read Notifications
    await readNotifications(ctx, organization._id);
  }
});
