import { z } from 'zod';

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
  toRow: (person, ctx) => ({ ...shared.toRow(person, ctx), organization: person.organizationId ? ctx.names[person.organizationId] : 'Motakaro', search: person.enrichment?.status }),
  create: {
    input: shared.create!.input.extend({ organizationId: recordId('organizations').nullable().describe('Null only for the ones of Motakaro') }),
    isSensitive: ({ organizationId }) => !!organizationId,
    run: ({ convex }, { organizationId, companyId, ...data }) => convex.mutation(api.people.create, { ...data, companyId: companyId ?? undefined, organizationId: organizationId ?? undefined })
  },
  update: {
    input: shared.update!.input.extend({
      findContact: z
        .array(z.enum(['email', 'phone']))
        .min(1)
        .optional()
        .describe('Only when they ask to find their email or phone, and never the ones they already have. The phone costs ten times more than the email, so only when they want it. Needs their LinkedIn, or their surname and company')
    }),
    isSensitive: ({ findContact }) => !!findContact,
    toPrompt: ({ findContact }) => findContact && `Find the ${findContact.join(' and ')} of this person?`,
    async run(ctx, person, { findContact, ...data }) {
      if (Object.keys(data).length) await shared.update!.run(ctx, person, data);
      if (!findContact) return;

      // Find Contact
      await ctx.convex.action(api.people.enrich, { id: person._id, fields: findContact });
      return 'Searching. Their page fills in by itself in about a minute, so tell them and finish without waiting';
    }
  }
});
