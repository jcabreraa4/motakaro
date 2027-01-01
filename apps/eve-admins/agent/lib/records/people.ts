import { z } from 'zod';

import { api } from '@workspace/backend/_generated/api';
import { listPeople, people as shared } from '@workspace/records/sections/people';
import { recordId } from '@workspace/records/utils/fields';
import { defineSection } from '@workspace/records/workspace';

import { listEverywhere } from '@/agent/lib/records/list-everywhere';

export const people = defineSection({
  ...shared,
  list: (ctx, filters) => listEverywhere(ctx, filters.organizationId, (organizationId) => listPeople(ctx, filters, organizationId)),
  async get(access, id) {
    const person = await shared.get(access, id);
    return person && { ...person, clientVisible: !!person.organizationId }; // Always Seen by Clients
  },
  toRow: (person, ctx) => ({ ...shared.toRow(person, ctx), organization: person.organizationId ? ctx.names[person.organizationId] : 'Motakaro', search: person.enrichment?.status }),
  async read(ctx, person) {
    const tasks = await ctx.convex.query(api.tasks.list, { personId: person._id });
    return { ...(await shared.read!(ctx, person)), openTasks: tasks.map(({ _id, name, status, due }) => ({ id: _id, name, status, due })) };
  },
  create: {
    input: shared.create!.input.extend({ organizationId: recordId('organizations').nullable().describe('Null only for the ones of Motakaro') }),
    isSensitive: ({ organizationId }) => !!organizationId,
    run: ({ convex }, { organizationId, ...data }) => convex.mutation(api.people.create, { ...data, organizationId: organizationId ?? undefined })
  },
  insert: {
    input: shared.insert!.input.extend({ organizationId: recordId('organizations').nullable().describe('Null only for the ones of Motakaro') }),
    run: ({ convex }, { items, organizationId }) => convex.mutation(api.people.insert, { people: items, organizationId: organizationId ?? undefined })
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
    toPrompt: ({ findContact }) => findContact && `Find the ${findContact.join(' and ')} of this prospect?`,
    async run(ctx, person, { findContact, ...data }) {
      if (Object.keys(data).length) await shared.update!.run(ctx, person, data);
      if (!findContact) return;

      // Enrich Prospect
      await ctx.convex.action(api.people.enrich, { id: person._id, fields: findContact });
      return 'Searching. Their page fills in by itself in about a minute, so tell them and finish without waiting';
    }
  }
});
