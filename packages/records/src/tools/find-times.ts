import { defineTool } from 'eve/tools';
import { z } from 'zod';

import type { Id } from '@workspace/backend/_generated/dataModel';
import { formatDate, parseDate } from '@workspace/records/utils/dates';
import { localDay, recordId } from '@workspace/records/utils/fields';
import type { RecordsContext, Workspace } from '@workspace/records/workspace';

type ListSlots = (convex: RecordsContext['convex'], args: { id?: Id<'meetings'>; start: number; end: number }) => Promise<number[]>;

const maxTimes = 200;

export function findTimes(workspace: Workspace, listSlots: ListSlots) {
  return defineTool({
    description: 'Find the free times to book or move a meeting. Always use it before proposing or booking one.',
    inputSchema: z.object({
      from: localDay,
      to: localDay.describe('Included, two weeks later at most'),
      meetingId: recordId('meetings').optional().describe('Only when moving a meeting')
    }),
    label: {
      start: () => 'Searching times'
    },
    async execute({ from, to, meetingId }, ctx) {
      // Check Dates
      const { convex, timeZone } = await workspace.open(ctx);
      const end = parseDate(`${to} 23:59`, timeZone);
      if (end < Date.now()) throw new Error('These days are in the past, check the year');

      // Obtain Slots
      const slots = await listSlots(convex, { id: meetingId, start: Math.max(parseDate(from, timeZone), Date.now()), end });

      // Return Times
      return { timeZone, times: slots.slice(0, maxTimes).map((slot) => formatDate(slot, timeZone)) };
    }
  });
}
