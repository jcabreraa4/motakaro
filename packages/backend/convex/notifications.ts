import { v } from 'convex/values';

import type { Id } from './_generated/dataModel';
import { type MutationCtx, type QueryCtx } from './_generated/server';
import { adminMutation, adminQuery, clientMutation, clientQuery } from './functions';
import { notificationsKind } from './schema';
import { emptyPage, getPage, pageArgs } from './utils/pages';
import { getClientRecord, getRecord, verifyClientRecord, verifyRecord } from './utils/records';

const maxRecent = 8;

const kindFilters = { unread: { read: false }, important: { starred: true } };

function listRecent(ctx: QueryCtx, organizationId?: Id<'organizations'>) {
  return ctx.db
    .query('notifications')
    .withIndex('by_organizationId', (q) => q.eq('organizationId', organizationId))
    .order('desc')
    .take(maxRecent);
}

async function hasUnread(ctx: QueryCtx, organizationId?: Id<'organizations'>) {
  return !!(await ctx.db
    .query('notifications')
    .withIndex('by_organizationId_read', (q) => q.eq('organizationId', organizationId).eq('read', false))
    .first());
}

async function readNotifications(ctx: MutationCtx, organizationId?: Id<'organizations'>) {
  const unread = await ctx.db
    .query('notifications')
    .withIndex('by_organizationId_read', (q) => q.eq('organizationId', organizationId).eq('read', false))
    .collect();
  await Promise.all(unread.map((notification) => ctx.db.patch(notification._id, { read: true, updated: Date.now() })));
}

export const browse = adminQuery({
  args: {
    ...pageArgs,
    kind: v.optional(notificationsKind)
  },
  handler: async (ctx, { kind, ...args }) => {
    // Return Notifications of Motakaro
    return await getPage(ctx, 'notifications', args, { scope: { organizationId: undefined }, filter: kind && kindFilters[kind], order: '_creationTime' });
  }
});

// Only the Recent Ones
export const list = adminQuery({
  args: {},
  handler: async (ctx) => {
    // Return Notifications
    return await listRecent(ctx);
  }
});

// True When Some Are Unread
export const check = adminQuery({
  args: {},
  handler: async (ctx) => {
    // Return Unread
    return await hasUnread(ctx);
  }
});

export const get = adminQuery({
  args: {
    id: v.string()
  },
  handler: async (ctx, args) => {
    // Return Notification
    return await getRecord(ctx, 'notifications', args.id);
  }
});

export const update = adminMutation({
  args: {
    id: v.id('notifications'),
    read: v.optional(v.boolean())
  },
  handler: async (ctx, { id, ...args }) => {
    // Verify Notification
    await verifyRecord(ctx, 'notifications', id);

    // Update Notification
    await ctx.db.patch(id, { ...args, updated: Date.now() });
  }
});

export const read = adminMutation({
  args: {},
  handler: async (ctx) => {
    // Read Notifications
    await readNotifications(ctx);
  }
});

// Client Functions

export const clientBrowse = clientQuery({
  args: {
    ...pageArgs,
    kind: v.optional(notificationsKind)
  },
  handler: async (ctx, { kind, ...args }) => {
    if (!ctx.organization) return emptyPage;

    // Return Notifications
    return await getPage(ctx, 'notifications', args, { scope: { organizationId: ctx.organization._id }, filter: kind && kindFilters[kind], order: '_creationTime' });
  }
});

// Only the Recent Ones
export const clientList = clientQuery({
  args: {},
  handler: async (ctx) => {
    if (!ctx.organization) return null;

    // Return Notifications
    return await listRecent(ctx, ctx.organization._id);
  }
});

// True When Some Are Unread
export const clientCheck = clientQuery({
  args: {},
  handler: async (ctx) => {
    if (!ctx.organization) return false;

    // Return Unread
    return await hasUnread(ctx, ctx.organization._id);
  }
});

export const clientGet = clientQuery({
  args: {
    id: v.string()
  },
  handler: async (ctx, args) => {
    // Return Notification
    return await getClientRecord(ctx, 'notifications', args.id);
  }
});

export const clientUpdate = clientMutation({
  args: {
    id: v.id('notifications'),
    read: v.optional(v.boolean())
  },
  handler: async (ctx, { id, ...args }) => {
    // Verify Notification
    await verifyClientRecord(ctx, 'notifications', id);

    // Update Notification
    await ctx.db.patch(id, { ...args, updated: Date.now() });
  }
});

export const clientRead = clientMutation({
  args: {},
  handler: async (ctx) => {
    // Read Notifications
    await readNotifications(ctx, ctx.organization._id);
  }
});
