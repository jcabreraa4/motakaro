import { type Value, compareValues } from 'convex/values';

import { isNext } from '@workspace/meetings/utils/is-next';
import { extractType } from '@workspace/render/utils/extract-type';

import type { Doc, Id, TableNames } from './_generated/dataModel';
import type { QueryCtx } from './_generated/server';
import { select } from './pages';
import { toWords } from './words';

const lastWords = '\uffff'; // Records Without the Value Go After the Others

type Derive<Table extends TableNames> = (record: Doc<Table>, ctx: QueryCtx) => Partial<Doc<Table>> | Promise<Partial<Doc<Table>>>;

async function getOrganizationWords(ctx: QueryCtx, id?: Id<'organizations'>) {
  const organization = id && (await ctx.db.get(id));
  return toWords(organization?.name) || lastWords;
}

// Phones Are Found Without Spaces, With the Country Code or Without It
function toDigits(phone = '') {
  const digits = phone.replace(/\D/g, '');
  return [digits, digits.slice(-10), digits.slice(-9)];
}

async function getAssigneeWords(ctx: QueryCtx, taskId: Id<'tasks'>) {
  const assignments = await select(ctx, 'assignments', { taskId }).collect();
  const admins = await Promise.all(assignments.map(({ adminId }) => ctx.db.get(adminId)));
  return toWords(...admins.flatMap((admin) => (admin ? [admin.name, admin.surname] : []))) || lastWords;
}

// Fields That Each Table Keeps to Search, Filter and Sort, `functions.ts` Updates Them in Every Write
export const derived: { [Table in TableNames]?: Derive<Table> } = {
  companies: ({ name, website, industry, country }) => ({ words: toWords(name, website, industry, country) }),
  clients: ({ name, surname, email, clerkId }) => ({ words: toWords(name, surname, email, clerkId) }),
  conversations: ({ name, note }) => ({ words: toWords(name, note) }),
  documents: ({ name }) => ({ words: toWords(name) }),
  posts: ({ name, content }) => ({ words: toWords(name, content) }),
  resources: ({ name }) => ({ words: toWords(name) }),
  notifications: ({ name, content }) => ({ words: toWords(name, content) }),
  invoices: async ({ name, organizationId }, ctx) => {
    const organizationWords = await getOrganizationWords(ctx, organizationId);
    return { words: toWords(name, organizationWords), organizationWords };
  },
  meetings: async ({ name, organizer, attendees, status, start, organizationId }, ctx) => {
    const organizationWords = await getOrganizationWords(ctx, organizationId);
    return {
      words: toWords(name, organizer, ...attendees, organizationWords),
      organizationWords,
      position: isNext({ status }) ? [1, -start] : [0, start] // Next Ones From the Closest, Then the Past Ones
    };
  },
  people: async ({ name, surname, role, email, phone, companyId }, ctx) => {
    const company = companyId && (await ctx.db.get(companyId));
    return {
      words: toWords(name, surname, role, email, phone, ...toDigits(phone), company?.name),
      companyWords: toWords(company?.name) || lastWords
    };
  },
  tasks: async ({ _id, name, status, due, updated }, ctx) => ({
    words: toWords(name),
    assigneeWords: await getAssigneeWords(ctx, _id),
    dueWords: due ?? lastWords,
    position: status === 'finished' ? [0, updated] : [1, -Date.parse(due ?? '9999-12-31')] // Open Ones From the Closest, Then the Finished Ones
  }),
  multimedia: async ({ _id, name, type }, ctx) => ({
    words: toWords(name),
    kind: extractType(type),
    library: !!(await select(ctx, 'attachments', { multimediaId: _id, target: 'library' }).first())
  })
};

// Null When the Record Already Has Them
export async function getChanges<Table extends TableNames>(ctx: QueryCtx, table: Table, record: Doc<Table>) {
  const fields = await derived[table]!(record, ctx);
  const isChanged = Object.entries(fields).some(([name, value]) => compareValues(value as Value, record[name as keyof Doc<Table>] as Value) !== 0);
  return isChanged ? fields : null;
}
