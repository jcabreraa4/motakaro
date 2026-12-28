import { v } from 'convex/values';

import { query } from './_generated/server';
import { getClientAuth, verifyClientAuth } from './auth';
import { clerk } from './clerk';
import { adminAction, adminMutation, adminQuery, clientQuery, internalMutation, mutation } from './functions';
import { getPage, pageArgs, select } from './pages';
import { getClerkRecord, getRecord, verifyClerkRecord, verifyRecord } from './records';
import { peopleLocation, peoplePermission } from './schema';

export const browse = adminQuery({
  args: pageArgs,
  handler: async (ctx, args) => {
    // Return Clients
    return await getPage(ctx, 'clients', args, { order: 'starred' });
  }
});

export const list = adminQuery({
  args: {
    emails: v.array(v.string())
  },
  handler: async (ctx, args) => {
    // Return Clients With Those Emails
    const clients = await Promise.all(args.emails.map((email) => select(ctx, 'clients', { email: email.toLowerCase() }).first()));
    return clients.filter((client) => client !== null);
  }
});

export const get = adminQuery({
  args: {
    id: v.optional(v.string()),
    clerkId: v.optional(v.string())
  },
  handler: async (ctx, args) => {
    // Return Client
    if (args.id) {
      return await getRecord(ctx, 'clients', args.id);
    } else if (args.clerkId) {
      return await getClerkRecord(ctx, 'clients', args.clerkId);
    }
  }
});

export const update = adminMutation({
  args: {
    id: v.id('clients'),
    note: v.optional(v.string()),
    phone: v.optional(v.string()),
    twitter: v.optional(v.string()),
    linkedin: v.optional(v.string()),
    starred: v.optional(v.boolean())
  },
  handler: async (ctx, { id, ...args }) => {
    // Verify Client
    await verifyRecord(ctx, 'clients', id);

    // Update Client
    await ctx.db.patch(id, { ...args, updated: Date.now() });
  }
});

// Clerk Sends the Changes Back Through the Webhook
export const rename = adminAction({
  args: {
    clerkId: v.string(),
    name: v.string(),
    surname: v.string()
  },
  handler: async (ctx, args) => {
    // Update Clerk
    await clerk.users.updateUser(args.clerkId, { firstName: args.name, lastName: args.surname });
  }
});

// Client Functions

export const clientList = clientQuery({
  args: {},
  handler: async (ctx) => {
    if (!ctx.organization) return null;

    // Obtain Memberships
    const memberships = await select(ctx, 'memberships', { organizationId: ctx.organization._id }).collect();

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
      const client = await getClerkRecord(ctx, 'clients', identity.subject);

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
    const client = await verifyClerkRecord(ctx, 'clients', identity.subject);

    // Update Client
    await ctx.db.patch(client._id, {
      ...args,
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
    const client = await getClerkRecord(ctx, 'clients', identity.subject);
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
    const client = await getClerkRecord(ctx, 'clients', args.clerkId);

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
    const client = await verifyClerkRecord(ctx, 'clients', args.clerkId);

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
