import { pick } from 'convex-helpers';
import { ConvexError } from 'convex/values';

import type { Doc } from '../_generated/dataModel';
import type { MutationCtx, QueryCtx } from '../_generated/server';

// `get` or `verify` a Record

type AnyCtx = QueryCtx | MutationCtx;
type Organization = Doc<'organizations'>;

// Shown in the Errors
const names = {
  accounts: 'Account',
  admins: 'Admin',
  clients: 'Client',
  companies: 'Company',
  conversations: 'Conversation',
  documents: 'Document',
  invitations: 'Invitation',
  invoices: 'Invoice',
  meetings: 'Meeting',
  memberships: 'Membership',
  multimedia: 'File',
  notifications: 'Notification',
  organizations: 'Organization',
  people: 'Prospect',
  posts: 'Post',
  resources: 'Resource',
  tasks: 'Task'
};

type RecordTable = keyof typeof names;
type ClerkTable = 'admins' | 'clients' | 'invitations' | 'invoices' | 'organizations';
type ClientTable = 'accounts' | 'companies' | 'documents' | 'meetings' | 'multimedia' | 'notifications' | 'people' | 'posts' | 'tasks';

function verifyFound<Table extends RecordTable>(table: Table, record: Doc<Table> | null) {
  if (!record) throw new ConvexError(`${names[table]} not found`);
  return record;
}

export async function getRecord<Table extends RecordTable>(ctx: AnyCtx, table: Table, id: string): Promise<Doc<Table> | null> {
  const recordId = ctx.db.normalizeId(table, id);
  return recordId && (await ctx.db.get(recordId));
}

export async function verifyRecord<Table extends RecordTable>(ctx: AnyCtx, table: Table, id: string) {
  return verifyFound(table, await getRecord(ctx, table, id));
}

// By Their Id in Clerk

export async function getClerkRecord<Table extends ClerkTable>(ctx: AnyCtx, table: Table, clerkId: string): Promise<Doc<Table> | null> {
  const record = await ctx.db
    .query(table as ClerkTable)
    .withIndex('by_clerkId', (q) => q.eq('clerkId', clerkId))
    .first();
  return record as Doc<Table> | null;
}

export async function verifyClerkRecord<Table extends ClerkTable>(ctx: AnyCtx, table: Table, clerkId: string) {
  return verifyFound(table, await getClerkRecord(ctx, table, clerkId));
}

// By Their Id in Cal.com

export async function verifyMeeting(ctx: AnyCtx, calcomId: string) {
  const meeting = await ctx.db
    .query('meetings')
    .withIndex('by_calcomId', (q) => q.eq('calcomId', calcomId))
    .first();
  return verifyFound('meetings', meeting);
}

// Own and Visible Records

export function isVisible(record: object, organization: Organization) {
  return 'organizationId' in record && record.organizationId === organization._id && (!('clientVisible' in record) || record.clientVisible === true);
}

export async function getClientRecord<Table extends ClientTable>(ctx: AnyCtx & { organization: Organization | null }, table: Table, id: string) {
  const record = await getRecord(ctx, table, id);
  return record && ctx.organization && isVisible(record, ctx.organization) ? record : null;
}

export async function verifyClientRecord<Table extends ClientTable>(ctx: AnyCtx & { organization: Organization }, table: Table, id: string) {
  const record = await verifyRecord(ctx, table, id);
  if (!isVisible(record, ctx.organization)) throw new ConvexError('Unauthorized');
  return record;
}

// Keeps Optional Fields
export function pickFields<Item extends object, Field extends keyof Item>(item: Item, fields: Field[]): Pick<Item, Field> {
  return pick(item, fields);
}

// Admins Open Everything

type SharedCtx = AnyCtx & { organization?: Organization };

function isClient<Ctx extends SharedCtx>(ctx: Ctx): ctx is Ctx & { organization: Organization } {
  return !!ctx.organization;
}

export async function getSharedRecord<Table extends ClientTable>(ctx: SharedCtx, table: Table, id: string) {
  return isClient(ctx) ? await getClientRecord(ctx, table, id) : await getRecord(ctx, table, id);
}

export async function verifySharedRecord<Table extends ClientTable>(ctx: SharedCtx, table: Table, id: string) {
  return isClient(ctx) ? await verifyClientRecord(ctx, table, id) : await verifyRecord(ctx, table, id);
}
