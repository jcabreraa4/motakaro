import { v } from 'convex/values';

import type { Doc } from './_generated/dataModel';
import { sharedQuery } from './functions';

type Status = Doc<'people'>['status'];

const isOpportunity = (status?: Status) => status === 'interested' || status === 'meeting';
const isClosed = (status: Status) => status === 'won' || status === 'lost';

// Open Now or Closed Since a Date
export const list = sharedQuery({
  args: {
    from: v.number(),
    organizationId: v.optional(v.id('organizations'))
  },
  handler: async (ctx, { from, ...args }) => {
    const organizationId = ctx.organization?._id ?? args.organizationId;

    // Obtain Open Ones
    const open = await Promise.all(
      (['interested', 'meeting'] as const).map((status) =>
        ctx.db
          .query('people')
          .withIndex('by_organizationId_status', (q) => q.eq('organizationId', organizationId).eq('status', status))
          .collect()
      )
    );

    // Obtain Closed Ones
    const closings = await Promise.all(
      (['won', 'lost'] as const).map((status) =>
        ctx.db
          .query('stages')
          .withIndex('by_organizationId_status_date', (q) => q.eq('organizationId', organizationId).eq('status', status).gte('date', from))
          .collect()
      )
    );
    const ids = new Set(
      closings
        .flat()
        .filter(({ status, previous }) => status === 'won' || isOpportunity(previous)) // Others Were Never Interested
        .map(({ personId }) => personId)
    );
    const closed = (await Promise.all([...ids].map((id) => ctx.db.get(id)))).filter((person) => !!person && isClosed(person.status)) as Doc<'people'>[];

    // Return Opportunities
    return await Promise.all(
      [...open.flat(), ...closed].map(async ({ _id, _creationTime, status, value, source }) => {
        const stages = await ctx.db
          .query('stages')
          .withIndex('by_personId', (q) => q.eq('personId', _id))
          .collect();
        return {
          _id,
          status,
          value,
          source,
          opened: stages.find((stage) => isOpportunity(stage.status))?.date ?? _creationTime, // Older Ones Have No Stages
          closed: isClosed(status) ? stages.filter((stage) => stage.status === status).pop()?.date : undefined
        };
      })
    );
  }
});
