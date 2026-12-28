import { createClerkClient } from '@clerk/backend';
import { isClerkAPIResponseError } from '@clerk/backend/errors';
import { ConvexError, type Infer, v } from 'convex/values';

import { action, internalAction, query } from './_generated/server';
import { getClientAuth, verifyAdminAuth } from './auth';
import { env } from './env';
import { internalMutation, mutation } from './functions';
import { createNotification } from './notifier';
import { organizationsPlan } from './schema';

function toName(plan: Infer<typeof organizationsPlan>) {
  return plan.charAt(0).toUpperCase() + plan.slice(1);
}

export const list = query({
  args: {
    clientId: v.optional(v.id('clients'))
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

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

export const get = query({
  args: {
    id: v.optional(v.string()),
    clerkId: v.optional(v.string())
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Return Organization
    if (args.id) {
      const id = ctx.db.normalizeId('organizations', args.id);
      return id && (await ctx.db.get(id));
    } else if (args.clerkId) {
      return await ctx.db
        .query('organizations')
        .withIndex('by_clerkId', (q) => q.eq('clerkId', args.clerkId!))
        .first();
    }
  }
});

// Clerk Sends the Changes Back Through the Webhook
export const create = action({
  args: {
    name: v.string(),
    slug: v.string()
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Verify Slug
    if (args.slug === 'motakaro') throw new ConvexError('Slug not available.'); // Internal Routes

    // Create Organization
    const clerk = createClerkClient({ secretKey: env.CLERK_CLIENTS_SECRET_KEY });
    await clerk.organizations.createOrganization({ name: args.name, slug: args.slug }).catch((error) => {
      const code = isClerkAPIResponseError(error) && error.errors[0]?.code;
      if (code === 'form_identifier_exists') throw new ConvexError('Slug not available.');
      if (code === 'form_param_format_invalid') throw new ConvexError('Slug not valid.');
      throw error;
    });
  }
});

export const update = mutation({
  args: {
    id: v.id('organizations'),
    note: v.optional(v.string()),
    starred: v.optional(v.boolean()),
    website: v.optional(v.string()),
    language: v.optional(v.string()),
    phone: v.optional(v.string()),
    twitter: v.optional(v.string()),
    linkedin: v.optional(v.string())
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Obtain Organization
    const organization = await ctx.db.get(args.id);
    if (!organization) throw new ConvexError('Organization not found');

    // Update Organization
    await ctx.db.patch(args.id, {
      ...(args.note !== undefined ? { note: args.note } : {}),
      ...(args.starred !== undefined ? { starred: args.starred } : {}),
      ...(args.website !== undefined ? { website: args.website } : {}),
      ...(args.language !== undefined ? { language: args.language } : {}),
      ...(args.phone !== undefined ? { phone: args.phone } : {}),
      ...(args.twitter !== undefined ? { twitter: args.twitter } : {}),
      ...(args.linkedin !== undefined ? { linkedin: args.linkedin } : {}),
      updated: Date.now()
    });
  }
});

// Clerk Sends the Changes Back Through the Webhook
export const rename = action({
  args: {
    clerkId: v.string(),
    name: v.string()
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Update Clerk
    const clerk = createClerkClient({ secretKey: env.CLERK_CLIENTS_SECRET_KEY });
    await clerk.organizations.updateOrganization(args.clerkId, { name: args.name });
  }
});

export const upload = action({
  args: {
    clerkId: v.string(),
    file: v.bytes(),
    type: v.string()
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Update Clerk
    const clerk = createClerkClient({ secretKey: env.CLERK_CLIENTS_SECRET_KEY });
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
    const client = await ctx.db
      .query('clients')
      .withIndex('by_clerkId', (q) => q.eq('clerkId', identity.subject))
      .first();
    if (!client) throw new ConvexError('Client not found');

    // Obtain Memberships
    const memberships = await ctx.db
      .query('memberships')
      .withIndex('by_clientId', (q) => q.eq('clientId', client._id))
      .collect();

    // Return Organizations
    const organizations = await Promise.all(memberships.map((membership) => ctx.db.get(membership.organizationId)));
    return organizations.filter((organization) => organization !== null).map((organization) => ({ ...organization, note: undefined })); // Internal Note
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
    const organization = await ctx.db
      .query('organizations')
      .withIndex('by_clerkId', (q) => q.eq('clerkId', args.clerkId))
      .first();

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
    const organization = await ctx.db
      .query('organizations')
      .withIndex('by_clerkId', (q) => q.eq('clerkId', args.clerkId))
      .first();
    if (!organization) throw new ConvexError('Organization not found');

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
    const organization = await ctx.db
      .query('organizations')
      .withIndex('by_clerkId', (q) => q.eq('clerkId', args.clerkId))
      .first();
    if (!organization) throw new ConvexError('Organization not found');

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
    const organization = await ctx.db
      .query('organizations')
      .withIndex('by_clerkId', (q) => q.eq('clerkId', args.clerkId))
      .first();
    if (!organization) throw new ConvexError('Organization not found');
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
    const clerk = createClerkClient({ secretKey: env.CLERK_CLIENTS_SECRET_KEY });
    await clerk.organizations.updateOrganization(args.clerkId, {
      adminDeleteEnabled: false
    });
  }
});
