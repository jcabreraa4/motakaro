import { v } from 'convex/values';

import { adminMutation, adminQuery, internalMutation } from './functions';
import { getClerkRecord, verifyClerkRecord } from './records';
import { peopleLocation, peoplePermission } from './schema';

export const list = adminQuery({
  args: {
    filter: v.optional(v.literal('actives'))
  },
  handler: async (ctx, args) => {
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

export const get = adminQuery({
  args: {},
  handler: async (ctx) => {
    try {
      // Return Admin
      return await getClerkRecord(ctx, 'admins', ctx.identity.subject);
    } catch {
      return null;
    }
  }
});

export const update = adminMutation({
  args: {
    onboarded: v.optional(v.boolean()),
    permission: v.optional(peoplePermission),
    phone: v.optional(v.string()),
    twitter: v.optional(v.string()),
    linkedin: v.optional(v.string())
  },
  handler: async (ctx, args) => {
    // Obtain Admin
    const admin = await verifyClerkRecord(ctx, 'admins', ctx.identity.subject);

    // Update Admin
    await ctx.db.patch(admin._id, {
      ...args,
      ...(Object.keys(args).length ? { updated: Date.now() } : {}), // Presence Sends Nothing
      seen: Date.now()
    });
  }
});

export const locate = adminMutation({
  args: {
    location: peopleLocation
  },
  handler: async (ctx, args) => {
    // Obtain Admin
    const admin = await getClerkRecord(ctx, 'admins', ctx.identity.subject);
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
    const admin = await getClerkRecord(ctx, 'admins', args.clerkId);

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
    const admin = await verifyClerkRecord(ctx, 'admins', args.clerkId);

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
