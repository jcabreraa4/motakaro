import type { Id } from '../_generated/dataModel';
import type { MutationCtx } from '../_generated/server';

interface NotificationParams {
  name: string;
  content: string;
  link?: string;
  starred?: boolean;
  organizationId?: Id<'organizations'>; // Empty for Motakaro
}

export async function createNotification(ctx: MutationCtx, { starred = false, ...params }: NotificationParams) {
  // Remove Previous One
  const notifications = await ctx.db
    .query('notifications')
    .withIndex('by_organizationId_link', (q) => q.eq('organizationId', params.organizationId).eq('link', params.link))
    .collect();
  const previous = notifications.filter(({ name, content }) => name === params.name && (params.link || content === params.content)); // Without a Link Only the Same
  await Promise.all(previous.map((notification) => ctx.db.delete(notification._id)));

  // Create Notification
  await ctx.db.insert('notifications', { ...params, starred, note: '', read: false, updated: Date.now() });
}
