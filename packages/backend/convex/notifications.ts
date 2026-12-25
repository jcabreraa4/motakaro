import { ConvexError, v } from 'convex/values';

import { mutation, query } from './_generated/server';
import { getClientOrganization, verifyAdminAuth, verifyClientOrganization } from './auth';

export const list = query({
  args: {
    limit: v.optional(v.number()),
    organizationId: v.optional(v.id('organizations'))
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Return Notifications
    const query = ctx.db
      .query('notifications')
      .withIndex('by_organizationId', (q) => q.eq('organizationId', args.organizationId))
      .order('desc');
    return args.limit ? await query.take(args.limit) : await query.collect();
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

// Client Functions

export const clientList = query({
  args: {
    limit: v.optional(v.number())
  },
  handler: async (ctx, args) => {
    // Obtain Organization
    const organization = await getClientOrganization(ctx);
    if (!organization) return null;

    // Return Notifications
    const query = ctx.db
      .query('notifications')
      .withIndex('by_organizationId', (q) => q.eq('organizationId', organization._id))
      .order('desc');
    return args.limit ? await query.take(args.limit) : await query.collect();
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
