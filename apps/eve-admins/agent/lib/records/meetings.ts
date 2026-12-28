import { z } from 'zod';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { formatDate, parseDate } from '@workspace/records/utils/dates';
import { localDate, recordId } from '@workspace/records/utils/fields';
import { listPages } from '@workspace/records/utils/list-pages';
import { defineSection } from '@workspace/records/workspace';

export const meetings = defineSection({
  name: 'meeting',
  async list({ convex }, { organizationId }) {
    const meetings = await listPages((paginationOpts) => convex.query(api.meetings.browse, { search: '', organizationId: (organizationId as Id<'organizations'>) ?? undefined, paginationOpts }));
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
      clientId: recordId('clients').describe('Client who receives the invitation'),
      organizationId: recordId('organizations'),
      start: localDate.describe('One of the times of find_times'),
      guests: z.array(z.email()).describe('Other people to invite'),
      message: z.string().describe('The attendees read it')
    }),
    isSensitive: () => true, // Cal.com Sends an Email to the Attendees
    async run({ convex, timeZone }, { start, ...data }) {
      await convex.action(api.meetings.create, { ...data, start: parseDate(start, timeZone), timeZone });
    }
  },
  update: {
    input: z.object({
      note: z.string().optional().describe('Internal, the client does not see it'),
      starred: z.boolean().optional(),
      organizationId: recordId('organizations').nullable().optional().describe('Its clients see the meeting'),
      start: localDate.optional().describe('Only to move it, one of the times of find_times'),
      reason: z.string().optional().describe('Why it moves, the attendees read it')
    }),
    isSensitive: ({ start, organizationId }) => !!start || organizationId !== undefined, // Its Clients See It or Stop Seeing It
    async run({ convex, timeZone }, meeting, { start, reason, ...data }) {
      if (Object.keys(data).length) await convex.mutation(api.meetings.update, { id: meeting._id, ...data });
      if (!start) return;

      // Cal.com Sends the New Date Later
      await convex.action(api.meetings.reschedule, { id: meeting._id, start: parseDate(start, timeZone), reason: reason ?? '' });
      return `Moved to ${start}, the card changes in a few seconds`;
    }
  },
  remove: ({ convex }, meeting, reason) => convex.action(api.meetings.cancel, { id: meeting._id, reason })
});
