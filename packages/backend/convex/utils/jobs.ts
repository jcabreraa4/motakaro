import { ConvexError, type Infer } from 'convex/values';

import type { Doc, Id } from '../_generated/dataModel';
import type { MutationCtx, QueryCtx } from '../_generated/server';
import type { PersonCompany, peopleCompanies } from '../schema';
import { verifyRecord } from './records';

// Companies of a Person

type Companies = Infer<typeof peopleCompanies>;

function getJobs(ctx: QueryCtx, personId: Id<'people'>) {
  return ctx.db
    .query('jobs')
    .withIndex('by_personId', (q) => q.eq('personId', personId))
    .collect();
}

// Main One First
export async function listCompanies(ctx: QueryCtx, { _id, companyId, role }: Doc<'people'>): Promise<PersonCompany[]> {
  const jobs = await getJobs(ctx, _id);
  const companies = await Promise.all(
    [{ companyId, role }, ...jobs].map(async ({ companyId, role }) => {
      const company = companyId && (await ctx.db.get(companyId));
      return company && { id: company._id, name: company.name, role };
    })
  );
  return companies.filter((company) => !!company);
}

// Same Organization
export async function verifyCompanies(ctx: MutationCtx, companies: Companies, organizationId?: Id<'organizations'>) {
  if (new Set(companies.map(({ id }) => id)).size < companies.length) throw new ConvexError('They are already in this company.');
  for (const { id } of companies) {
    const company = await verifyRecord(ctx, 'companies', id);
    if (company.organizationId !== organizationId) throw new ConvexError('Unauthorized');
  }
}

export async function setCompanies(ctx: MutationCtx, personId: Id<'people'>, [main, ...others]: Companies) {
  // Replace Jobs
  for (const job of await getJobs(ctx, personId)) await ctx.db.delete(job._id);
  for (const { id, role } of others) await ctx.db.insert('jobs', { role: role?.trim() || undefined, personId, companyId: id, updated: Date.now() });

  // Update Person
  await ctx.db.patch(personId, main ? { companyId: main.id, role: main.role?.trim() || undefined } : { companyId: undefined }); // Keeps the Last Role
}
