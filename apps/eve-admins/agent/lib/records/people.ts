import { api } from '@workspace/backend/_generated/api';
import { listPeople, people as shared } from '@workspace/records/sections/people';
import { recordId } from '@workspace/records/utils/fields';
import { defineSection } from '@workspace/records/workspace';

import { listEverywhere } from '@/agent/lib/records/list-everywhere';

export const people = defineSection({
  ...shared,
  list: (ctx, { organizationId, search }) => listEverywhere(ctx, organizationId, (organizationId) => listPeople(ctx, search, organizationId)),
  async get(access, id) {
    const person = await shared.get(access, id);
    return person && { ...person, clientVisible: !!person.organizationId }; // Its Clients Always See It
  },
  toRow: (person, ctx) => ({ ...shared.toRow(person, ctx), organization: person.organizationId ? ctx.names[person.organizationId] : 'Motakaro' }),
  create: {
    input: shared.create!.input.extend({ organizationId: recordId('organizations').nullable().describe('Null only for the ones of Motakaro') }),
    isSensitive: ({ organizationId }) => !!organizationId,
    run: ({ convex }, { organizationId, companyId, ...data }) => convex.mutation(api.people.create, { ...data, companyId: companyId ?? undefined, organizationId: organizationId ?? undefined })
  }
});
