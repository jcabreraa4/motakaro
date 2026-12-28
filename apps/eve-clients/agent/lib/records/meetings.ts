import { z } from 'zod';

import { api } from '@workspace/backend/_generated/api';
import { formatDate, parseDate } from '@workspace/records/utils/dates';
import { localDate } from '@workspace/records/utils/fields';
import { listPages } from '@workspace/records/utils/list-pages';
import { defineSection } from '@workspace/records/workspace';

export const meetings = defineSection({
  name: 'meeting',
  list: ({ convex }) => listPages((paginationOpts) => convex.query(api.meetings.clientBrowse, { search: '', paginationOpts })),
  get: ({ convex }, id) => convex.query(api.meetings.clientGet, { id }),
  toRow: (meeting, { timeZone }) => ({
    id: meeting._id,
    name: meeting.name,
    date: formatDate(meeting.start, timeZone),
    end: formatDate(meeting.end, timeZone),
    status: meeting.status,
    attendees: meeting.attendees
  }),
  read: async (_, { organizer, link, message, rescheduling, cancellation, rejection, transcript }) => ({ organizer, link, message, rescheduling, cancellation, rejection, transcript }),
  create: {
    input: z.object({
      start: localDate.describe('One of the times of find_times'),
      guests: z.array(z.email()).describe('Other people to invite'),
      message: z.string().describe('What they want to talk about, the Motakaro team reads it')
    }),
    isSensitive: () => true, // Cal.com Sends an Email to the Attendees
    async run({ convex, timeZone }, { start, ...data }) {
      await convex.action(api.meetings.clientCreate, { ...data, start: parseDate(start, timeZone), timeZone });
    }
  },
  update: {
    input: z.object({
      start: localDate.describe('One of the times of find_times'),
      reason: z.string().describe('Why it moves, the attendees read it')
    }),
    isSensitive: () => true,
    async run({ convex, timeZone }, meeting, { start, reason }) {
      await convex.action(api.meetings.clientReschedule, { id: meeting._id, start: parseDate(start, timeZone), reason });
      return `Moved to ${start}, the card changes in a few seconds`; // Cal.com Sends the New Date Later
    }
  },
  remove: ({ convex }, meeting, reason) => convex.action(api.meetings.clientCancel, { id: meeting._id, reason })
});
