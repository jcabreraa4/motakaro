import { ConvexError, v } from 'convex/values';

import { query } from './_generated/server';
import { verifyAdminAuth } from './auth';
import { internalMutation, mutation } from './functions';
import { peopleLocation, peoplePermission } from './schema';

export const list = query({
  args: {
    filter: v.optional(v.literal('actives'))
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Return Actives
    if (args.filter) {
      const threshold = Date.now() - 60000;
      return await ctx.db
        .query('admins')
        .filter((q) => q.gte(q.field('seen'), threshold))
        .order('desc')
        .collect();
    }

    // Return Admins
    return await ctx.db.query('admins').order('desc').collect();
  }
});

export const get = query({
  args: {},
  handler: async (ctx) => {
    // Verify Identity
    const identity = await verifyAdminAuth(ctx);

    try {
      // Return Admin
      return await ctx.db
        .query('admins')
        .withIndex('by_clerkId', (q) => q.eq('clerkId', identity.subject))
        .first();
    } catch {
      return null;
    }
  }
});

export const update = mutation({
  args: {
    onboarded: v.optional(v.boolean()),
    permission: v.optional(peoplePermission),
    phone: v.optional(v.string()),
    twitter: v.optional(v.string()),
    linkedin: v.optional(v.string())
  },
  handler: async (ctx, args) => {
    // Verify Identity
    const identity = await verifyAdminAuth(ctx);

    // Obtain Admin
    const admin = await ctx.db
      .query('admins')
      .withIndex('by_clerkId', (q) => q.eq('clerkId', identity.subject))
      .first();
    if (!admin) throw new ConvexError('Admin not found');

    // Update Admin
    await ctx.db.patch(admin._id, {
      ...(args.onboarded !== undefined ? { onboarded: args.onboarded } : {}),
      ...(args.permission !== undefined ? { permission: args.permission } : {}),
      ...(args.phone !== undefined ? { phone: args.phone } : {}),
      ...(args.twitter !== undefined ? { twitter: args.twitter } : {}),
      ...(args.linkedin !== undefined ? { linkedin: args.linkedin } : {}),
      ...(Object.keys(args).length ? { updated: Date.now() } : {}), // Presence Sends Nothing
      seen: Date.now()
    });
  }
});

export const locate = mutation({
  args: {
    location: peopleLocation
  },
  handler: async (ctx, args) => {
    // Verify Identity
    const identity = await verifyAdminAuth(ctx);

    // Obtain Admin
    const admin = await ctx.db
      .query('admins')
      .withIndex('by_clerkId', (q) => q.eq('clerkId', identity.subject))
      .first();
    if (!admin) return; // Not Created by the Webhook Yet

    // Update Location
    if (admin.location?.city === args.location.city && admin.location.country === args.location.country) return;
    await ctx.db.patch(admin._id, { location: args.location });
  }
});

// Internal Mutations

export const internalUpsert = internalMutation({
  args: {
    clerkId: v.string(),
    email: v.string(),
    name: v.string(),
    surname: v.string(),
    avatar: v.string()
  },
  handler: async (ctx, args) => {
    // Obtain Admin
    const admin = await ctx.db
      .query('admins')
      .withIndex('by_clerkId', (q) => q.eq('clerkId', args.clerkId))
      .first();

    if (admin) {
      // Update Admin
      await ctx.db.patch(admin._id, { ...args, updated: Date.now() });
    } else {
      // Create Admin
      await ctx.db.insert('admins', {
        clerkId: args.clerkId,
        email: args.email,
        name: args.name,
        surname: args.surname,
        avatar: args.avatar,
        onboarded: false,
        starred: false,
        updated: Date.now()
      });
    }
  }
});

export const internalRemove = internalMutation({
  args: {
    clerkId: v.string()
  },
  handler: async (ctx, args) => {
    // Obtain Admin
    const admin = await ctx.db
      .query('admins')
      .withIndex('by_clerkId', (q) => q.eq('clerkId', args.clerkId))
      .first();
    if (!admin) throw new ConvexError('Admin not found');

    // Remove Assignments
    const assignments = await ctx.db
      .query('assignments')
      .withIndex('by_adminId', (q) => q.eq('adminId', admin._id))
      .collect();
    await Promise.all(assignments.map((assignment) => ctx.db.delete(assignment._id)));

    // Remove Admin
    await ctx.db.delete(admin._id);
  }
});
