import { createClerkClient } from '@clerk/backend';
import { ConvexError, v } from 'convex/values';

import { action, query } from './_generated/server';
import { verifyAdminAuth } from './auth';
import { env } from './env';
import { internalMutation } from './functions';
import { membershipsRole } from './schema';

export const list = query({
  args: {
    organizationId: v.id('organizations')
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Obtain Memberships
    const memberships = await ctx.db
      .query('memberships')
      .withIndex('by_organizationId', (q) => q.eq('organizationId', args.organizationId))
      .collect();

    // Obtain Clients
    const clients = await Promise.all(
      memberships.map(async (membership) => {
        const client = await ctx.db.get(membership.clientId);
        return client && { ...client, role: membership.role };
      })
    );

    // Return Clients
    return clients.filter((client) => client !== null);
  }
});

// Clerk Sends the Changes Back Through the Webhook
export const update = action({
  args: {
    role: membershipsRole,
    clientClerkId: v.string(),
    organizationClerkId: v.string()
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Update Membership
    const clerk = createClerkClient({ secretKey: env.CLERK_CLIENTS_SECRET_KEY });
    await clerk.organizations.updateOrganizationMembership({ organizationId: args.organizationClerkId, userId: args.clientClerkId, role: args.role });
  }
});

export const remove = action({
  args: {
    clientClerkId: v.string(),
    organizationClerkId: v.string()
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Remove Membership
    const clerk = createClerkClient({ secretKey: env.CLERK_CLIENTS_SECRET_KEY });
    await clerk.organizations.deleteOrganizationMembership({ organizationId: args.organizationClerkId, userId: args.clientClerkId });
  }
});

// Internal Mutations

export const internalUpsert = internalMutation({
  args: {
    role: membershipsRole,
    clientClerkId: v.string(),
    organizationClerkId: v.string()
  },
  handler: async (ctx, args) => {
    // Obtain Client
    const client = await ctx.db
      .query('clients')
      .withIndex('by_clerkId', (q) => q.eq('clerkId', args.clientClerkId))
      .first();
    if (!client) throw new ConvexError('Client not found');

    // Obtain Organization
    const organization = await ctx.db
      .query('organizations')
      .withIndex('by_clerkId', (q) => q.eq('clerkId', args.organizationClerkId))
      .first();
    if (!organization) throw new ConvexError('Organization not found');

    // Obtain Membership
    const membership = await ctx.db
      .query('memberships')
      .withIndex('by_clientId_organizationId', (q) => q.eq('clientId', client._id).eq('organizationId', organization._id))
      .first();

    if (membership) {
      // Update Membership
      await ctx.db.patch(membership._id, {
        role: args.role,
        updated: Date.now()
      });
    } else {
      // Create Membership
      await ctx.db.insert('memberships', {
        role: args.role,
        clientId: client._id,
        organizationId: organization._id,
        updated: Date.now()
      });
    }
  }
});

export const internalRemove = internalMutation({
  args: {
    clientClerkId: v.string(),
    organizationClerkId: v.string()
  },
  handler: async (ctx, args) => {
    // Obtain Client
    const client = await ctx.db
      .query('clients')
      .withIndex('by_clerkId', (q) => q.eq('clerkId', args.clientClerkId))
      .first();
    if (!client) return; // If client already deleted, race condition

    // Obtain Organization
    const organization = await ctx.db
      .query('organizations')
      .withIndex('by_clerkId', (q) => q.eq('clerkId', args.organizationClerkId))
      .first();
    if (!organization) return; // If organization already deleted, race condition

    // Obtain Membership
    const membership = await ctx.db
      .query('memberships')
      .withIndex('by_clientId_organizationId', (q) => q.eq('clientId', client._id).eq('organizationId', organization._id))
      .first();
    if (!membership) throw new ConvexError('Membership not found');

    // Remove Membership
    await ctx.db.delete(membership._id);
  }
});
