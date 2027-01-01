import { z } from 'zod';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { formatDate, parseDate } from '@workspace/records/utils/dates';
import { localDate, recordId } from '@workspace/records/utils/fields';
import { listPages } from '@workspace/records/utils/list-pages';
import { defineSection } from '@workspace/records/workspace';

export const meetings = defineSection({
  name: 'meeting',
  async list(ctx, { organizationId }) {
    const meetings = await listPages(ctx, (paginationOpts) => ctx.convex.query(api.meetings.browse, { search: '', organizationId: (organizationId as Id<'organizations'>) ?? undefined, paginationOpts }));
    return organizationId === null ? meetings.filter((meeting) => !meeting.organizationId) : meetings;
  },
  get: ({ convex }, id) => convex.query(api.meetings.get, { id }),
  toRow: (meeting, { timeZone, names }) => ({
    id: meeting._id,
    name: meeting.name,
    date: formatDate(meeting.start, timeZone),
    end: formatDate(meeting.end, timeZone),
    status: meeting.status,
    attendees: meeting.attendees,
    organization: meeting.organizationId && names[meeting.organizationId],
    note: meeting.note || undefined,
    starred: meeting.starred
  }),
  read: async (_, { organizer, link, message, website, attribution, rescheduling, cancellation, rejection, transcript }) => ({
    organizer,
    link,
    message,
    website,
    attribution,
    rescheduling,
    cancellation,
    rejection,
    transcript
  }),
  create: {
    input: z.object({
      organizationId: recordId('organizations').nullable().describe('Its clients see the meeting. Null with people from outside, like a lead'),
      start: localDate.describe('One of the times of find_times'),
      guests: z.array(z.email()).min(1).describe('Everyone who comes, the clients of the organization first'),
      message: z.string().describe('The attendees read it')
    }),
    isSensitive: () => true, // Cal.com Emails the Attendees
    async run({ convex, timeZone }, { start, organizationId, ...data }) {
      await convex.action(api.meetings.create, { ...data, organizationId: organizationId ?? undefined, start: parseDate(start, timeZone), timeZone });
    }
  },
  update: {
    input: z.object({
      name: z.string().optional(),
      note: z.string().optional().describe('Internal, the client does not see it'),
      starred: z.boolean().optional(),
      organizationId: recordId('organizations').nullable().optional().describe('Its clients see the meeting'),
      start: localDate.optional().describe('Only to move it, one of the times of find_times'),
      reason: z.string().optional().describe('Why it moves, the attendees read it')
    }),
    isSensitive: ({ start, organizationId }) => !!start || organizationId !== undefined, // Changes Its Visibility
    async run({ convex, timeZone }, meeting, { start, reason, ...data }) {
      if (Object.keys(data).length) await convex.mutation(api.meetings.update, { id: meeting._id, ...data });
      if (!start) return;

      // Date Arrives Later
      await convex.action(api.meetings.reschedule, { id: meeting._id, start: parseDate(start, timeZone), reason: reason ?? '' });
      return `Moved to ${start}, the card changes in a few seconds`;
    }
  },
  remove: ({ convex }, meeting, reason) => convex.action(api.meetings.cancel, { id: meeting._id, reason })
});
