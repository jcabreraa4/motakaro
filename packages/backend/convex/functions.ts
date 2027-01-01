import { customAction, customCtx, customMutation, customQuery } from 'convex-helpers/server/customFunctions';
import { Triggers } from 'convex-helpers/server/triggers';
import { ConvexError, v } from 'convex/values';

import type { DataModel } from './_generated/dataModel';
import { type MutationCtx, type QueryCtx, action, query, internalMutation as rawInternalMutation, mutation as rawMutation } from './_generated/server';
import { env } from './env';
import { getClientOrganization, verifyAdminAuth, verifyClientAuth, verifyClientOrganization, verifyIdentity } from './utils/auth';
import { derived, getChanges } from './utils/derived';
import type { BrowsedTable } from './utils/pages';

const triggers = new Triggers<DataModel>();

// Update Derived Fields
for (const table of Object.keys(derived) as BrowsedTable[]) {
  triggers.register(table, async (ctx, { id, newDoc }) => {
    if (!newDoc) return;
    const changes = await getChanges(ctx, table, newDoc);
    if (changes) await ctx.innerDb.patch(id, changes);
  });
}

// Update Dependent Records

triggers.register('organizations', async (ctx, { id, oldDoc, newDoc }) => {
  if (!oldDoc || !newDoc || oldDoc.name === newDoc.name) return;
  for (const table of ['invoices', 'meetings'] as const) {
    const records = await ctx.db
      .query(table)
      .withIndex('by_organizationId', (q) => q.eq('organizationId', id))
      .collect();
    for (const record of records) await ctx.db.patch(record._id, {});
  }
});

triggers.register('admins', async (ctx, { id, oldDoc, newDoc }) => {
  if (!oldDoc || !newDoc || (oldDoc.name === newDoc.name && oldDoc.surname === newDoc.surname)) return;
  const assignments = await ctx.db
    .query('assignments')
    .withIndex('by_adminId', (q) => q.eq('adminId', id))
    .collect();
  for (const { taskId } of assignments) await ctx.db.patch(taskId, {});
});

triggers.register('assignments', async (ctx, { oldDoc, newDoc }) => {
  const { taskId } = (newDoc ?? oldDoc)!;
  if (await ctx.db.get(taskId)) await ctx.db.patch(taskId, {});
});

triggers.register('attachments', async (ctx, { oldDoc, newDoc }) => {
  const { multimediaId, target } = (newDoc ?? oldDoc)!;
  if (target === 'library' && (await ctx.db.get(multimediaId))) await ctx.db.patch(multimediaId, {});
});

// Saved for the Metrics
triggers.register('people', async (ctx, { id, oldDoc, newDoc }) => {
  if (newDoc && newDoc.status !== oldDoc?.status) await ctx.db.insert('stages', { status: newDoc.status, previous: oldDoc?.status, date: Date.now(), personId: id, organizationId: newDoc.organizationId });
  if (newDoc) return;
  const stages = await ctx.db
    .query('stages')
    .withIndex('by_personId', (q) => q.eq('personId', id))
    .collect();
  for (const stage of stages) await ctx.db.delete(stage._id);
});

// Keeps the Tasks of a Removed Prospect
triggers.register('people', async (ctx, { id, newDoc }) => {
  if (newDoc) return;
  const tasks = await ctx.db
    .query('tasks')
    .withIndex('by_personId', (q) => q.eq('personId', id))
    .collect();
  for (const task of tasks) await ctx.db.patch(task._id, { personId: undefined });
});

// Base Mutations
export const mutation = customMutation(rawMutation, customCtx(triggers.wrapDB));
export const internalMutation = customMutation(rawInternalMutation, customCtx(triggers.wrapDB));

// Functions of the Admins App

export const adminQuery = customQuery(
  query,
  customCtx(async (ctx) => ({ identity: await verifyAdminAuth(ctx) }))
);

export const adminMutation = customMutation(
  rawMutation,
  customCtx(async (ctx) => ({ ...triggers.wrapDB(ctx), identity: await verifyAdminAuth(ctx) }))
);

export const adminAction = customAction(
  action,
  customCtx(async (ctx) => ({ identity: await verifyAdminAuth(ctx) }))
);

// Functions of the Clients App

export const clientQuery = customQuery(
  query,
  customCtx(async (ctx) => ({ organization: await getClientOrganization(ctx) }))
);

export const clientMutation = customMutation(
  rawMutation,
  customCtx(async (ctx) => ({ ...triggers.wrapDB(ctx), organization: await verifyClientOrganization(ctx) }))
);

export const clientAction = customAction(
  action,
  customCtx(async (ctx) => ({ identity: await verifyClientAuth(ctx) }))
);

// Functions of the Landing Server

export const landingMutation = customMutation(rawMutation, {
  args: { secret: v.string() },
  input: async (ctx, { secret }) => {
    if (secret !== env.LANDING_SECRET_KEY) throw new ConvexError('Unauthorized');
    return { ctx: triggers.wrapDB(ctx), args: {} };
  }
});

// Functions of Both Apps

export async function getAccess(ctx: QueryCtx | MutationCtx) {
  const { issuer } = await verifyIdentity(ctx);
  return { organization: issuer === 'clients' ? await verifyClientOrganization(ctx) : undefined };
}

export const sharedQuery = customQuery(query, customCtx(getAccess));

export const sharedMutation = customMutation(
  rawMutation,
  customCtx(async (ctx) => ({ ...triggers.wrapDB(ctx), ...(await getAccess(ctx)) }))
);

// Only Checks the Session
export const sharedAction = customAction(
  action,
  customCtx(async (ctx) => {
    await verifyIdentity(ctx);
    return {};
  })
);
