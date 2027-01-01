import { z } from 'zod';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { formatDate } from '@workspace/records/utils/dates';
import { listPages } from '@workspace/records/utils/list-pages';
import { type RecordsContext, defineSection } from '@workspace/records/workspace';

const fields = z.object({
  name: z.string().min(1),
  website: z.string(),
  industry: z.string(),
  size: z.string().describe('Employees, like 11-50'),
  country: z.string(),
  phone: z.string(),
  linkedin: z.string(),
  note: z.string(),
  starred: z.boolean()
});

export function listCompanies(ctx: RecordsContext, search = '', organizationId?: Id<'organizations'>) {
  return listPages(ctx, (paginationOpts) => ctx.convex.query(api.companies.browse, { search, organizationId, paginationOpts }));
}

// Shared by Both Agents
export const companies = defineSection({
  name: 'company',
  hasSearch: true,
  hasSharedNote: true,
  list: (ctx, { search }) => listCompanies(ctx, search),
  get: ({ convex }, id) => convex.query(api.companies.get, { id }),
  toRow: (company, { timeZone }) => ({
    id: company._id,
    name: company.name,
    date: formatDate(company.updated, timeZone),
    website: company.website,
    industry: company.industry,
    size: company.size,
    country: company.country,
    phone: company.phone,
    linkedin: company.linkedin,
    note: company.note || undefined,
    starred: company.starred
  }),
  async read(ctx, company) {
    const people = await listPages(ctx, (paginationOpts) => ctx.convex.query(api.people.browse, { search: '', companyId: company._id, paginationOpts }));
    return { people: people.map(({ _id, name, surname, companies, status }) => ({ id: _id, name: `${name} ${surname}`.trim(), role: companies.find(({ id }) => id === company._id)?.role, status })) };
  },
  create: {
    input: fields.partial().required({ name: true }),
    run: ({ convex }, data) => convex.mutation(api.companies.create, data)
  },
  update: {
    input: fields.partial(),
    run: ({ convex }, company, data) => convex.mutation(api.companies.update, { id: company._id, ...data })
  },
  remove: ({ convex }, company) => convex.mutation(api.companies.remove, { id: company._id })
});
