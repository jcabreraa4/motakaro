import { TZDate } from '@date-fns/tz';
import { startOfMonth, subMonths } from 'date-fns';
import { defineTool } from 'eve/tools';
import { z } from 'zod';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { getAnalytics, getSources } from '@workspace/backend/utils/metrics';
import { isTelegram } from '@workspace/records/utils/medium';
import type { Workspace } from '@workspace/records/workspace';

// Organization Only in Admins
export function showAnalytics(workspace: Workspace, input?: { organizationId: z.ZodType<Id<'organizations'> | null> }) {
  return defineTool({
    description: 'Show in the chat the analytics of the prospects, and read them: value of the pipeline, win rate, sales cycle, velocity and sources. Use it for any question about how the sales go.',
    inputSchema: z.object({
      months: z.enum(['3', '6', '12']).describe('With the current one, 6 by default'),
      ...input
    }),
    label: {
      start: () => 'Reading analytics'
    },
    async execute({ months, ...rest }, ctx) {
      // Obtain Opportunities
      const { convex, timeZone } = await workspace.open(ctx);
      const { organizationId } = rest as { organizationId?: Id<'organizations'> | null };
      const from = startOfMonth(subMonths(new TZDate(Date.now(), timeZone), Number(months) - 1)).getTime();
      const opportunities = await convex.query(api.analytics.list, { from, organizationId: organizationId ?? undefined });

      // Return Metrics
      const { open, won, lost, value, winRate, cycle, velocity } = getAnalytics(opportunities);
      return {
        open: `${open} already interested or with a meeting`,
        won,
        lost,
        value: value || 'None written yet',
        winRate: winRate === undefined ? 'No data yet' : `${Math.round(winRate * 100)}%`,
        cycle: cycle === undefined ? 'No data yet' : `${Math.round(cycle)} days from interested to won`,
        velocity: velocity === undefined ? 'No data yet' : `${Math.round(velocity)} expected per day`,
        sources: getSources(opportunities),
        advice: isTelegram(ctx) ? 'Write only the numbers that answer, in a short list or table' : 'The user already sees a card with these numbers and a chart. Answer in one or two sentences with what they mean, without listing them again'
      };
    }
  });
}
