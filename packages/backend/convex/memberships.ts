import { ConvexError, v } from 'convex/values';

import { clerk } from './clerk';
import { adminAction, adminQuery, internalMutation } from './functions';
import { getClerkRecord, verifyClerkRecord } from './records';
import { membershipsRole } from './schema';

export const list = adminQuery({
  args: {
    organizationId: v.id('organizations')
  },
  handler: async (ctx, args) => {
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
export const update = adminAction({
  args: {
    role: membershipsRole,
    clientClerkId: v.string(),
    organizationClerkId: v.string()
  },
  handler: async (ctx, args) => {
    // Update Membership
    await clerk.organizations.updateOrganizationMembership({ organizationId: args.organizationClerkId, userId: args.clientClerkId, role: args.role });
  }
});

export const remove = adminAction({
  args: {
    clientClerkId: v.string(),
    organizationClerkId: v.string()
  },
  handler: async (ctx, args) => {
    // Remove Membership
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
    const client = await verifyClerkRecord(ctx, 'clients', args.clientClerkId);

    // Obtain Organization
    const organization = await verifyClerkRecord(ctx, 'organizations', args.organizationClerkId);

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
    const client = await getClerkRecord(ctx, 'clients', args.clientClerkId);
    if (!client) return; // If client already deleted, race condition

    // Obtain Organization
    const organization = await getClerkRecord(ctx, 'organizations', args.organizationClerkId);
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
