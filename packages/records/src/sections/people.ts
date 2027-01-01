import { TZDate } from '@date-fns/tz';
import { startOfDay, subDays } from 'date-fns';
import { z } from 'zod';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { quietDays } from '@workspace/backend/utils/metrics';
import { formatDate } from '@workspace/records/utils/dates';
import { recordId } from '@workspace/records/utils/fields';
import { listPages } from '@workspace/records/utils/list-pages';
import { type Filters, type RecordsContext, defineSection } from '@workspace/records/workspace';

const fields = z.object({
  name: z.string().min(1).describe('Without the surname'),
  surname: z.string(),
  status: z.enum(['new', 'contacted', 'interested', 'meeting', 'won', 'lost']).describe('Where the sale is, new when they do not say it'),
  role: z.string().describe('Only without companies, since each one has its own'),
  email: z.string(),
  phone: z.string(),
  linkedin: z.string(),
  source: z.enum(['website', 'outbound', 'social', 'referral', 'event']).nullable().describe('How they arrived, only when it is known'),
  value: z.number().int().nonnegative().nullable().describe('What the sale is worth, without the currency'),
  lostReason: z.string().describe('Why the sale was lost, only with the status lost'),
  companies: z.array(z.object({ id: recordId('companies'), role: z.string().optional().describe('Their job there') })).describe('Every company where they work, the main one first. It replaces the previous list, so keep the others. Create a company before when it does not exist'),
  note: z.string(),
  starred: z.boolean()
});

// Repeated Ones Are Skipped
const items = z
  .array(
    z.object({
      name: z.string().min(1).describe('Without the surname'),
      surname: z.string().optional(),
      role: z.string().optional(),
      email: z.string().optional(),
      phone: z.string().optional(),
      linkedin: z.string().optional(),
      company: z.string().optional().describe('Name of the company, created when it does not exist'),
      website: z.string().optional().describe('Of the company'),
      note: z.string().optional()
    })
  )
  .min(2)
  .max(200);

export function listPeople(ctx: RecordsContext, { search = '', quiet }: Filters, organizationId?: Id<'organizations'>) {
  if (quiet) return ctx.convex.query(api.people.review, { before: subDays(startOfDay(new TZDate(Date.now(), ctx.timeZone)), quietDays).getTime(), organizationId });
  return listPages(ctx, (paginationOpts) => ctx.convex.query(api.people.browse, { search, organizationId, paginationOpts }));
}

// Shared by Both Agents
export const people = defineSection({
  name: 'prospect',
  hasSearch: true,
  hasSharedNote: true,
  list: (ctx, filters) => listPeople(ctx, filters),
  get: ({ convex }, id) => convex.query(api.people.get, { id }),
  toRow: (person, { timeZone }) => ({
    id: person._id,
    name: `${person.name} ${person.surname}`.trim(),
    date: formatDate(person.updated, timeZone),
    status: person.status,
    role: person.role,
    companies: person.companies,
    email: person.email,
    phone: person.phone,
    linkedin: person.linkedin,
    source: person.source,
    value: person.value,
    lostReason: person.lostReason,
    note: person.note || undefined,
    starred: person.starred
  }),
  async read({ convex, timeZone }, person) {
    const stages = await convex.query(api.stages.list, { personId: person._id });
    return { created: formatDate(person._creationTime, timeZone), history: stages.map(({ status, date }) => ({ status, date: formatDate(date, timeZone) })) };
  },
  create: {
    input: fields.partial().required({ name: true }),
    run: ({ convex }, data) => convex.mutation(api.people.create, data)
  },
  update: {
    input: fields.partial(),
    run: ({ convex }, person, data) => convex.mutation(api.people.update, { id: person._id, ...data })
  },
  insert: {
    input: z.object({ items }),
    run: ({ convex }, { items }) => convex.mutation(api.people.insert, { people: items })
  },
  remove: ({ convex }, person) => convex.mutation(api.people.remove, { id: person._id })
});
