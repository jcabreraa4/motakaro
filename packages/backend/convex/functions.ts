import { customAction, customCtx, customMutation, customQuery } from 'convex-helpers/server/customFunctions';
import { Triggers } from 'convex-helpers/server/triggers';
import { type Value, compareValues } from 'convex/values';

import type { DataModel, Doc, TableNames } from './_generated/dataModel';
import { action, query, internalMutation as rawInternalMutation, mutation as rawMutation } from './_generated/server';
import { getClientOrganization, verifyAdminAuth, verifyClientAuth, verifyClientOrganization } from './auth';
import { derived } from './derived';
import { select } from './pages';

const triggers = new Triggers<DataModel>();

// Update the Derived Fields of the Record
for (const table of Object.keys(derived) as TableNames[]) {
  triggers.register(table, async (ctx, { id, newDoc }) => {
    if (!newDoc) return;
    const fields = await derived[table]!(newDoc as never, ctx);
    const isChanged = Object.entries(fields).some(([name, value]) => compareValues(value as Value, newDoc[name as keyof Doc<TableNames>] as Value) !== 0);
    if (isChanged) await ctx.innerDb.patch(id, fields);
  });
}

// Records That Depend on Another One Are Written Again

triggers.register('organizations', async (ctx, { id, oldDoc, newDoc }) => {
  if (!oldDoc || !newDoc || oldDoc.name === newDoc.name) return;
  for (const table of ['invoices', 'meetings'] as const) {
    const records = await select(ctx, table, { organizationId: id }).collect();
    for (const record of records) await ctx.db.patch(record._id, {});
  }
});

triggers.register('admins', async (ctx, { id, oldDoc, newDoc }) => {
  if (!oldDoc || !newDoc || (oldDoc.name === newDoc.name && oldDoc.surname === newDoc.surname)) return;
  const assignments = await select(ctx, 'assignments', { adminId: id }).collect();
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

// Every Mutation Uses These Ones, so No Write Forgets the Fields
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

// Functions of the Clients App, Without a Session the Queries Have No Organization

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
