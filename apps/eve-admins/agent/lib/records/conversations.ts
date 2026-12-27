import { z } from 'zod';

import { api } from '@workspace/backend/_generated/api';
import { formatDate } from '@workspace/records/utils/dates';
import { defineSection } from '@workspace/records/workspace';

// Written by the Visitors of the Landing
export const conversations = defineSection({
  name: 'conversation',
  list: ({ convex }) => convex.query(api.conversations.list, {}),
  get: ({ convex }, id) => convex.query(api.conversations.get, { id }),
  toRow: (conversation, { timeZone }) => ({
    id: conversation._id,
    name: conversation.name,
    date: formatDate(conversation.updated, timeZone),
    messages: conversation.messages,
    note: conversation.note || undefined,
    starred: conversation.starred
  }),
  async read({ convex }, { _id }) {
    const conversation = await convex.query(api.conversations.get, { id: _id });
    return { history: conversation && conversation.history.map(({ role, text }) => ({ role, text })) };
  },
  update: {
    input: z.object({ note: z.string(), starred: z.boolean() }).partial(),
    run: ({ convex }, conversation, data) => convex.mutation(api.conversations.update, { id: conversation._id, ...data })
  },
  remove: ({ convex }, conversation) => convex.mutation(api.conversations.remove, { id: conversation._id })
});
