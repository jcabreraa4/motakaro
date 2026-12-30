import { v } from 'convex/values';

import { adminMutation, adminQuery, internalMutation } from './functions';
import { createNotification } from './utils/notifier';
import { getPage, pageArgs } from './utils/pages';
import { getClerkRecord, getRecord, verifyClerkRecord, verifyRecord } from './utils/records';

export const browse = adminQuery({
  args: pageArgs,
  handler: async (ctx, args) => {
    // Return Invoices
    return await getPage(ctx, 'invoices', args, { order: 'starred' });
  }
});

export const list = adminQuery({
  args: {
    organizationId: v.id('organizations')
  },
  handler: async (ctx, { organizationId }) => {
    // Return Organization Invoices
    return await ctx.db
      .query('invoices')
      .withIndex('by_organizationId', (q) => q.eq('organizationId', organizationId))
      .order('desc')
      .collect();
  }
});

export const get = adminQuery({
  args: {
    id: v.string()
  },
  handler: async (ctx, args) => {
    // Return Invoice
    return await getRecord(ctx, 'invoices', args.id);
  }
});

export const update = adminMutation({
  args: {
    id: v.id('invoices'),
    name: v.optional(v.string()),
    note: v.optional(v.string()),
    starred: v.optional(v.boolean())
  },
  handler: async (ctx, { id, ...args }) => {
    // Verify Invoice
    await verifyRecord(ctx, 'invoices', id);

    // Update Invoice
    await ctx.db.patch(id, { ...args, updated: Date.now() });
  }
});

// Internal Mutations

export const internalCreate = internalMutation({
  args: {
    clerkId: v.string(),
    name: v.string(),
    amount: v.number(),
    organizationClerkId: v.string()
  },
  handler: async (ctx, args) => {
    // Obtain Organization
    const organization = await verifyClerkRecord(ctx, 'organizations', args.organizationClerkId);

    // Obtain Invoice
    const invoice = await getClerkRecord(ctx, 'invoices', args.clerkId);
    if (invoice) return; // Clerk Can Retry

    // Create Invoice
    await ctx.db.insert('invoices', {
      clerkId: args.clerkId,
      name: args.name,
      note: '',
      amount: args.amount,
      starred: false,
      updated: Date.now(),
      organizationId: organization._id
    });
  }
});

export const internalFail = internalMutation({
  args: {
    name: v.string(),
    organizationClerkId: v.string()
  },
  handler: async (ctx, args) => {
    // Obtain Organization
    const organization = await verifyClerkRecord(ctx, 'organizations', args.organizationClerkId);

    // Notify Motakaro
    await createNotification(ctx, {
      name: 'Payment Failed',
      content: `The ${args.name} payment of ${organization.name} failed.`,
      starred: true,
      link: `/motakaro/organizations/${organization._id}`
    });

    // Notify Organization
    await createNotification(ctx, {
      name: 'Payment Failed',
      content: `Your ${args.name} payment failed. Check your card in Organization, Billing.`,
      starred: true,
      organizationId: organization._id
    });
  }
});
