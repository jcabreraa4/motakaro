import { api } from '@workspace/backend/_generated/api';
import { listCompanies, companies as shared } from '@workspace/records/sections/companies';
import { recordId } from '@workspace/records/utils/fields';
import { defineSection } from '@workspace/records/workspace';

import { listEverywhere } from '@/agent/lib/records/list-everywhere';

export const companies = defineSection({
  ...shared,
  list: (ctx, { organizationId, search }) => listEverywhere(ctx, organizationId, (organizationId) => listCompanies(ctx, search, organizationId)),
  async get(access, id) {
    const company = await shared.get(access, id);
    return company && { ...company, clientVisible: !!company.organizationId }; // Always Seen by Clients
  },
  toRow: (company, ctx) => ({ ...shared.toRow(company, ctx), organization: company.organizationId ? ctx.names[company.organizationId] : 'Motakaro' }),
  create: {
    input: shared.create!.input.extend({ organizationId: recordId('organizations').nullable().describe('Null only for the ones of Motakaro') }),
    isSensitive: ({ organizationId }) => !!organizationId,
    run: ({ convex }, { organizationId, ...data }) => convex.mutation(api.companies.create, { ...data, organizationId: organizationId ?? undefined })
  },
  insert: {
    input: shared.insert!.input.extend({ organizationId: recordId('organizations').nullable().describe('Null only for the ones of Motakaro') }),
    run: ({ convex }, { items, organizationId }) => convex.mutation(api.companies.insert, { companies: items, organizationId: organizationId ?? undefined })
  }
});
