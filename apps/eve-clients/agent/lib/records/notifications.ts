import { z } from 'zod';

import { api } from '@workspace/backend/_generated/api';
import { formatDate } from '@workspace/records/utils/dates';
import { listPages } from '@workspace/records/utils/list-pages';
import { defineSection } from '@workspace/records/workspace';

export const notifications = defineSection({
  name: 'notification',
  list: (ctx) => listPages(ctx, (paginationOpts) => ctx.convex.query(api.notifications.clientBrowse, { search: '', paginationOpts })),
  get: ({ convex }, id) => convex.query(api.notifications.clientGet, { id }),
  toRow: (notification, { timeZone }) => ({
    id: notification._id,
    name: notification.name,
    date: formatDate(notification._creationTime, timeZone),
    content: notification.content,
    read: notification.read
  }),
  update: {
    input: z.object({ read: z.boolean() }),
    run: ({ convex }, notification, data) => convex.mutation(api.notifications.clientUpdate, { id: notification._id, ...data })
  }
});
