import { z } from 'zod';

import { api } from '@workspace/backend/_generated/api';
import { formatDate } from '@workspace/records/utils/dates';
import { defineSection } from '@workspace/records/workspace';

export const notifications = defineSection({
  name: 'notification',
  list: async ({ convex }) => (await convex.query(api.notifications.clientList, {})) ?? [],
  async get({ convex }, id) {
    const notifications = await convex.query(api.notifications.clientList, {});
    return notifications?.find((notification) => notification._id === id);
  },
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
