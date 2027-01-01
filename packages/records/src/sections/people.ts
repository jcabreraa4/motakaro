import { z } from 'zod';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { formatDate } from '@workspace/records/utils/dates';
import { recordId } from '@workspace/records/utils/fields';
import { listPages } from '@workspace/records/utils/list-pages';
import { type RecordsContext, defineSection } from '@workspace/records/workspace';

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

export function listPeople(ctx: RecordsContext, search = '', organizationId?: Id<'organizations'>) {
  return listPages(ctx, (paginationOpts) => ctx.convex.query(api.people.browse, { search, organizationId, paginationOpts }));
}

// Shared by Both Agents
export const people = defineSection({
  name: 'prospect',
  hasSearch: true,
  hasSharedNote: true,
  list: (ctx, { search }) => listPeople(ctx, search),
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
  create: {
    input: fields.partial().required({ name: true }),
    run: ({ convex }, data) => convex.mutation(api.people.create, data)
  },
  update: {
    input: fields.partial(),
    run: ({ convex }, person, data) => convex.mutation(api.people.update, { id: person._id, ...data })
  },
  remove: ({ convex }, person) => convex.mutation(api.people.remove, { id: person._id })
});
