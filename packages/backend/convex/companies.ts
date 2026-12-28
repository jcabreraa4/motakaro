import { v } from 'convex/values';

import { internal } from './_generated/api';
import { formatFields, verifyUnique } from './crm';
import { sharedMutation, sharedQuery } from './functions';
import { getPage, pageArgs } from './pages';
import { getSharedRecord, verifySharedRecord } from './records';

const fields = {
  note: v.optional(v.string()),
  starred: v.optional(v.boolean()),
  website: v.optional(v.string()),
  linkedin: v.optional(v.string()),
  phone: v.optional(v.string()),
  industry: v.optional(v.string()),
  size: v.optional(v.string()),
  country: v.optional(v.string())
};

export const browse = sharedQuery({
  args: {
    ...pageArgs,
    organizationId: v.optional(v.id('organizations'))
  },
  handler: async (ctx, { organizationId, ...args }) => {
    // Return Companies
    return await getPage(ctx, 'companies', args, { scope: { organizationId: ctx.organization?._id ?? organizationId } });
  }
});

export const get = sharedQuery({
  args: {
    id: v.string()
  },
  handler: async (ctx, args) => {
    // Return Company
    return await getSharedRecord(ctx, 'companies', args.id);
  }
});

export const create = sharedMutation({
  args: {
    ...fields,
    name: v.string(),
    organizationId: v.optional(v.id('organizations'))
  },
  handler: async (ctx, args) => {
    // Verify Company
    const organizationId = ctx.organization?._id ?? args.organizationId;
    const data = formatFields(args);
    await verifyUnique(ctx, 'companies', organizationId, data);

    // Create Company
    return await ctx.db.insert('companies', { note: '', starred: false, ...data, updated: Date.now(), organizationId });
  }
});

export const remove = sharedMutation({
  args: {
    id: v.id('companies')
  },
  handler: async (ctx, args) => {
    // Verify Company
    await verifySharedRecord(ctx, 'companies', args.id);

    // Remove Company
    await ctx.db.delete(args.id);
    await ctx.scheduler.runAfter(0, internal.people.internalSync, { companyId: args.id });
  }
});

export const update = sharedMutation({
  args: {
    ...fields,
    id: v.id('companies'),
    name: v.optional(v.string())
  },
  handler: async (ctx, { id, ...args }) => {
    // Verify Company
    const company = await verifySharedRecord(ctx, 'companies', id);
    const data = formatFields(args);
    await verifyUnique(ctx, 'companies', company.organizationId, data, id);

    // Update Company
    await ctx.db.patch(id, { ...data, updated: Date.now() });
    if (data.name !== undefined && data.name !== company.name) await ctx.scheduler.runAfter(0, internal.people.internalSync, { companyId: id });
  }
});
