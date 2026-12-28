import { createClerkClient } from '@clerk/backend';
import { ConvexError, v } from 'convex/values';

import { action, query } from './_generated/server';
import { getClientAuth, getClientOrganization, verifyAdminAuth, verifyClientAuth } from './auth';
import { env } from './env';
import { internalMutation, mutation } from './functions';
import { getPage, pageArgs, select } from './pages';
import { peopleLocation, peoplePermission } from './schema';

export const browse = query({
  args: pageArgs,
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Return Clients
    return await getPage(ctx, 'clients', args, { order: 'starred' });
  }
});

export const list = query({
  args: {
    emails: v.array(v.string())
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Return Clients With Those Emails
    const clients = await Promise.all(args.emails.map((email) => select(ctx, 'clients', { email: email.toLowerCase() }).first()));
    return clients.filter((client) => client !== null);
  }
});

export const get = query({
  args: {
    id: v.optional(v.string()),
    clerkId: v.optional(v.string())
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Return Client
    if (args.id) {
      const id = ctx.db.normalizeId('clients', args.id);
      return id && (await ctx.db.get(id));
    } else if (args.clerkId) {
      return await ctx.db
        .query('clients')
        .withIndex('by_clerkId', (q) => q.eq('clerkId', args.clerkId!))
        .first();
    }
  }
});

export const update = mutation({
  args: {
    id: v.id('clients'),
    note: v.optional(v.string()),
    phone: v.optional(v.string()),
    twitter: v.optional(v.string()),
    linkedin: v.optional(v.string()),
    starred: v.optional(v.boolean())
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Obtain Client
    const client = await ctx.db.get(args.id);
    if (!client) throw new ConvexError('Client not found');

    // Update Client
    await ctx.db.patch(args.id, {
      ...(args.note !== undefined ? { note: args.note } : {}),
      ...(args.phone !== undefined ? { phone: args.phone } : {}),
      ...(args.twitter !== undefined ? { twitter: args.twitter } : {}),
      ...(args.linkedin !== undefined ? { linkedin: args.linkedin } : {}),
      ...(args.starred !== undefined ? { starred: args.starred } : {}),
      updated: Date.now()
    });
  }
});

// Clerk Sends the Changes Back Through the Webhook
export const rename = action({
  args: {
    clerkId: v.string(),
    name: v.string(),
    surname: v.string()
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Update Clerk
    const clerk = createClerkClient({ secretKey: env.CLERK_CLIENTS_SECRET_KEY });
    await clerk.users.updateUser(args.clerkId, { firstName: args.name, lastName: args.surname });
  }
});

// Client Functions

export const clientList = query({
  args: {},
  handler: async (ctx) => {
    // Obtain Organization
    const organization = await getClientOrganization(ctx);
    if (!organization) return null;

    // Obtain Memberships
    const memberships = await ctx.db
      .query('memberships')
      .withIndex('by_organizationId', (q) => q.eq('organizationId', organization._id))
      .collect();

    // Return Clients
    const clients = await Promise.all(memberships.map((membership) => ctx.db.get(membership.clientId)));
    return clients.filter((client) => client !== null).map(({ clerkId, name, surname, avatar }) => ({ clerkId, name, surname, avatar })); // Only Public Fields
  }
});

export const clientGet = query({
  args: {},
  handler: async (ctx) => {
    // Obtain Identity
    const identity = await getClientAuth(ctx);
    if (!identity) return null;

    try {
      // Obtain Client
      const client = await ctx.db
        .query('clients')
        .withIndex('by_clerkId', (q) => q.eq('clerkId', identity.subject))
        .first();

      // Return Client
      return client && { ...client, note: undefined }; // Internal Note
    } catch {
      return null;
    }
  }
});

export const clientUpdate = mutation({
  args: {
    onboarded: v.optional(v.boolean()),
    permission: v.optional(peoplePermission),
    phone: v.optional(v.string()),
    twitter: v.optional(v.string()),
    linkedin: v.optional(v.string())
  },
  handler: async (ctx, args) => {
    // Verify Identity
    const identity = await verifyClientAuth(ctx);

    // Obtain Client
    const client = await ctx.db
      .query('clients')
      .withIndex('by_clerkId', (q) => q.eq('clerkId', identity.subject))
      .first();
    if (!client) throw new ConvexError('Client not found');

    // Update Client
    await ctx.db.patch(client._id, {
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

export const clientLocate = mutation({
  args: {
    location: peopleLocation
  },
  handler: async (ctx, args) => {
    // Verify Identity
    const identity = await verifyClientAuth(ctx);

    // Obtain Client
    const client = await ctx.db
      .query('clients')
      .withIndex('by_clerkId', (q) => q.eq('clerkId', identity.subject))
      .first();
    if (!client) return; // Not Created by the Webhook Yet

    // Update Location
    if (client.location?.city === args.location.city && client.location.country === args.location.country) return;
    await ctx.db.patch(client._id, { location: args.location });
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
    // Obtain Client
    const client = await ctx.db
      .query('clients')
      .withIndex('by_clerkId', (q) => q.eq('clerkId', args.clerkId))
      .first();

    if (client) {
      // Update Client
      await ctx.db.patch(client._id, { ...args, updated: Date.now() });
    } else {
      // Create Client
      await ctx.db.insert('clients', {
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
    // Obtain Client
    const client = await ctx.db
      .query('clients')
      .withIndex('by_clerkId', (q) => q.eq('clerkId', args.clerkId))
      .first();
    if (!client) throw new ConvexError('Client not found');

    // Remove Memberships
    const memberships = await ctx.db
      .query('memberships')
      .withIndex('by_clientId', (q) => q.eq('clientId', client._id))
      .collect();
    await Promise.all(memberships.map((m) => ctx.db.delete(m._id)));

    // Remove Client
    await ctx.db.delete(client._id);
  }
});
