import { ConvexError, v } from 'convex/values';

import { adminMutation, adminQuery, internalMutation } from './functions';
import { invoicesCurrency, invoicesStatus } from './schema';
import { createNotification } from './utils/notifier';
import { getPage, pageArgs } from './utils/pages';
import { getClerkRecord, getRecord, verifyClerkRecord, verifyRecord } from './utils/records';

// Fixed in Clerk Payments
const paymentFields = {
  amount: v.number(),
  currency: invoicesCurrency,
  status: invoicesStatus,
  date: v.string(),
  organizationId: v.id('organizations')
};

function verifyAmount(amount: number) {
  if (!Number.isFinite(amount) || amount <= 0) throw new ConvexError('Amount not valid.');
}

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
      .withIndex('by_organizationId_date', (q) => q.eq('organizationId', organizationId))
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

export const create = adminMutation({
  args: {
    name: v.string(),
    note: v.string(),
    starred: v.boolean(),
    ...paymentFields
  },
  handler: async (ctx, args) => {
    // Verify Invoice
    verifyAmount(args.amount);
    await verifyRecord(ctx, 'organizations', args.organizationId);

    // Create Invoice
    return await ctx.db.insert('invoices', { ...args, updated: Date.now() });
  }
});

export const update = adminMutation({
  args: {
    id: v.id('invoices'),
    name: v.optional(v.string()),
    note: v.optional(v.string()),
    starred: v.optional(v.boolean()),
    ...v.object(paymentFields).partial().fields
  },
  handler: async (ctx, { id, ...args }) => {
    // Verify Invoice
    const invoice = await verifyRecord(ctx, 'invoices', id);
    if (invoice.clerkId && Object.keys(paymentFields).some((field) => field in args)) throw new ConvexError('Payments cannot change.');
    if (args.amount !== undefined) verifyAmount(args.amount);
    if (args.organizationId) await verifyRecord(ctx, 'organizations', args.organizationId);

    // Update Invoice
    await ctx.db.patch(id, { ...args, updated: Date.now() });
  }
});

export const remove = adminMutation({
  args: {
    id: v.id('invoices')
  },
  handler: async (ctx, args) => {
    // Verify Invoice
    const invoice = await verifyRecord(ctx, 'invoices', args.id);
    if (invoice.clerkId) throw new ConvexError('Payments cannot be deleted.');

    // Remove Invoice
    await ctx.db.delete(args.id);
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
      currency: 'usd', // Clerk Only Charges Dollars
      status: 'paid',
      date: new Date().toISOString().slice(0, 10),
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
