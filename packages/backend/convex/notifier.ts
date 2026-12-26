import type { Id } from './_generated/dataModel';
import type { MutationCtx } from './_generated/server';

interface NotificationParams {
  name: string;
  content: string;
  link?: string;
  starred?: boolean;
  organizationId?: Id<'organizations'>; // Empty for Motakaro
}

export async function createNotification(ctx: MutationCtx, { starred = false, ...params }: NotificationParams) {
  // Remove the Previous One About the Same Thing
  const notifications = await ctx.db
    .query('notifications')
    .withIndex('by_organizationId_link', (q) => q.eq('organizationId', params.organizationId).eq('link', params.link))
    .collect();
  const previous = notifications.filter((notification) => notification.name === params.name);
  await Promise.all(previous.map((notification) => ctx.db.delete(notification._id)));

  // Create Notification
  await ctx.db.insert('notifications', { ...params, starred, note: '', read: false, updated: Date.now() });
}
