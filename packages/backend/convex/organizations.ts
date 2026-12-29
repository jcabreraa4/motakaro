import { isClerkAPIResponseError } from '@clerk/backend/errors';
import { ConvexError, type Infer, v } from 'convex/values';

import { internalAction, query } from './_generated/server';
import { adminAction, adminMutation, adminQuery, internalMutation } from './functions';
import { type Organization, organizationsPlan } from './schema';
import { clerk } from './services/clerk';
import { getClientAuth } from './utils/auth';
import { createNotification } from './utils/notifier';
import { getClerkRecord, getRecord, pickFields, verifyClerkRecord, verifyRecord } from './utils/records';

function toName(plan: Infer<typeof organizationsPlan>) {
  return plan.charAt(0).toUpperCase() + plan.slice(1);
}

// Fields for Clients
function toClient(organization: Organization) {
  return pickFields(organization, ['_id', '_creationTime', 'clerkId', 'name', 'slug', 'logo', 'plan', 'onboarded', 'website', 'industry', 'language', 'phone', 'twitter', 'linkedin', 'updated']);
}

export type ClientOrganization = ReturnType<typeof toClient>;

export const list = adminQuery({
  args: {
    clientId: v.optional(v.id('clients'))
  },
  handler: async (ctx, args) => {
    // Return Client Organizations
    if (args.clientId) {
      const memberships = await ctx.db
        .query('memberships')
        .withIndex('by_clientId', (q) => q.eq('clientId', args.clientId!))
        .collect();
      const organizations = await Promise.all(memberships.map((membership) => ctx.db.get(membership.organizationId)));
      return organizations.filter((organization) => organization !== null);
    }

    // Return Organizations
    return await ctx.db.query('organizations').order('desc').collect();
  }
});

export const get = adminQuery({
  args: {
    id: v.optional(v.string()),
    clerkId: v.optional(v.string())
  },
  handler: async (ctx, args) => {
    // Return Organization
    if (args.id) {
      return await getRecord(ctx, 'organizations', args.id);
    } else if (args.clerkId) {
      return await getClerkRecord(ctx, 'organizations', args.clerkId);
    }
  }
});

// Synced by Webhook
export const create = adminAction({
  args: {
    name: v.string(),
    slug: v.string()
  },
  handler: async (ctx, args) => {
    // Verify Slug
    if (args.slug === 'motakaro') throw new ConvexError('Slug not available.'); // Internal Routes

    // Create Organization
    await clerk.organizations.createOrganization({ name: args.name, slug: args.slug }).catch((error) => {
      const code = isClerkAPIResponseError(error) && error.errors[0]?.code;
      if (code === 'form_identifier_exists') throw new ConvexError('Slug not available.');
      if (code === 'form_param_format_invalid') throw new ConvexError('Slug not valid.');
      throw error;
    });
  }
});

export const update = adminMutation({
  args: {
    id: v.id('organizations'),
    note: v.optional(v.string()),
    starred: v.optional(v.boolean()),
    website: v.optional(v.string()),
    industry: v.optional(v.string()),
    language: v.optional(v.string()),
    phone: v.optional(v.string()),
    twitter: v.optional(v.string()),
    linkedin: v.optional(v.string())
  },
  handler: async (ctx, { id, ...args }) => {
    // Verify Organization
    await verifyRecord(ctx, 'organizations', id);

    // Update Organization
    await ctx.db.patch(id, { ...args, updated: Date.now() });
  }
});

// Synced by Webhook
export const rename = adminAction({
  args: {
    clerkId: v.string(),
    name: v.string()
  },
  handler: async (ctx, args) => {
    // Update Clerk
    await clerk.organizations.updateOrganization(args.clerkId, { name: args.name });
  }
});

export const upload = adminAction({
  args: {
    clerkId: v.string(),
    file: v.bytes(),
    type: v.string()
  },
  handler: async (ctx, args) => {
    // Update Clerk
    await clerk.organizations.updateOrganizationLogo(args.clerkId, { file: new Blob([args.file], { type: args.type }) });
  }
});

// Client Functions

export const clientList = query({
  args: {},
  handler: async (ctx) => {
    // Obtain Identity
    const identity = await getClientAuth(ctx);
    if (!identity) return null;

    // Obtain Client
    const client = await verifyClerkRecord(ctx, 'clients', identity.subject);

    // Obtain Memberships
    const memberships = await ctx.db
      .query('memberships')
      .withIndex('by_clientId', (q) => q.eq('clientId', client._id))
      .collect();

    // Return Organizations
    const organizations = await Promise.all(memberships.map((membership) => ctx.db.get(membership.organizationId)));
    return organizations.filter((organization) => organization !== null).map(toClient);
  }
});

// Internal Mutations

export const internalUpsert = internalMutation({
  args: {
    clerkId: v.string(),
    name: v.string(),
    slug: v.string(),
    logo: v.string()
  },
  handler: async (ctx, args) => {
    // Obtain Organization
    const organization = await getClerkRecord(ctx, 'organizations', args.clerkId);

    if (organization) {
      // Update Organization
      await ctx.db.patch(organization._id, { ...args, updated: Date.now() });
    } else {
      // Create Organization
      await ctx.db.insert('organizations', {
        clerkId: args.clerkId,
        name: args.name,
        slug: args.slug,
        logo: args.logo,
        plan: 'inactive',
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
    // Obtain Organization
    const organization = await verifyClerkRecord(ctx, 'organizations', args.clerkId);

    // Remove Memberships
    const memberships = await ctx.db
      .query('memberships')
      .withIndex('by_organizationId', (q) => q.eq('organizationId', organization._id))
      .collect();
    await Promise.all(memberships.map((membership) => ctx.db.delete(membership._id)));

    // Remove Invitations
    const invitations = await ctx.db
      .query('invitations')
      .withIndex('by_organizationId_expires', (q) => q.eq('organizationId', organization._id))
      .collect();
    await Promise.all(invitations.map((invitation) => ctx.db.delete(invitation._id)));

    // Remove Organization
    await ctx.db.delete(organization._id);
  }
});

export const internalUpdate = internalMutation({
  args: {
    clerkId: v.string(),
    plan: organizationsPlan
  },
  handler: async (ctx, args) => {
    // Obtain Organization
    const organization = await verifyClerkRecord(ctx, 'organizations', args.clerkId);

    // Update Organization
    await ctx.db.patch(organization._id, { ...args, updated: Date.now() });

    // Notify Plan
    if (args.plan === organization.plan || args.plan === 'inactive') return;
    const isNew = organization.plan === 'inactive';
    await createNotification(ctx, {
      name: isNew ? 'Plan Activated' : 'Plan Changed',
      content: `${organization.name} ${isNew ? 'activated' : 'changed to'} the ${toName(args.plan)} plan.`,
      starred: true,
      link: `/motakaro/organizations/${organization._id}`
    });
  }
});

export const internalCancel = internalMutation({
  args: {
    clerkId: v.string()
  },
  handler: async (ctx, args) => {
    // Obtain Organization
    const organization = await verifyClerkRecord(ctx, 'organizations', args.clerkId);
    if (organization.plan === 'inactive') return;

    // Notify Cancellation
    await createNotification(ctx, {
      name: 'Plan Cancelled',
      content: `${organization.name} cancelled the ${toName(organization.plan)} plan.`,
      starred: true,
      link: `/motakaro/organizations/${organization._id}`
    });
  }
});

// Internal Actions

export const internalDisable = internalAction({
  args: {
    clerkId: v.string()
  },
  handler: async (ctx, args) => {
    await clerk.organizations.updateOrganization(args.clerkId, {
      adminDeleteEnabled: false
    });
  }
});
