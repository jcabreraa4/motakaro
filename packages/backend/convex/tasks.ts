import { ConvexError, v } from 'convex/values';

import { mutation, query } from './_generated/server';
import { getClientOrganization, verifyAdminAuth, verifyClientOrganization } from './auth';
import { type ClientTask, type Task, tasksStatus } from './schema';

// Undefined Fields Are Not Sent by Convex
function toClient(task: Task): ClientTask {
  const visible = { ...task, note: undefined, starred: undefined, adminId: undefined }; // Internal Fields
  return visible;
}

export const list = query({
  args: {
    organizationId: v.optional(v.id('organizations'))
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Return Tasks
    return await ctx.db
      .query('tasks')
      .withIndex('by_organizationId_clientVisible', (q) => q.eq('organizationId', args.organizationId))
      .collect();
  }
});

export const create = mutation({
  args: {
    name: v.string(),
    note: v.string(),
    status: tasksStatus,
    starred: v.boolean(),
    clientVisible: v.boolean(),
    clientStarred: v.boolean(),
    due: v.optional(v.string()),
    adminId: v.optional(v.id('admins')),
    organizationId: v.optional(v.id('organizations'))
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Create Task
    return await ctx.db.insert('tasks', { ...args, updated: Date.now() });
  }
});

export const remove = mutation({
  args: {
    id: v.id('tasks')
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Obtain Task
    const task = await ctx.db.get(args.id);
    if (!task) throw new ConvexError('Task not found');

    // Remove Task
    await ctx.db.delete(args.id);
  }
});

export const update = mutation({
  args: {
    id: v.id('tasks'),
    name: v.optional(v.string()),
    note: v.optional(v.string()),
    status: v.optional(tasksStatus),
    starred: v.optional(v.boolean()),
    clientVisible: v.optional(v.boolean()),
    clientStarred: v.optional(v.boolean()),
    due: v.optional(v.union(v.string(), v.null())), // Null Removes It
    adminId: v.optional(v.union(v.id('admins'), v.null())) // Null Removes It
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Obtain Task
    const task = await ctx.db.get(args.id);
    if (!task) throw new ConvexError('Task not found');

    // Update Task
    await ctx.db.patch(args.id, {
      ...(args.name !== undefined ? { name: args.name } : {}),
      ...(args.note !== undefined ? { note: args.note } : {}),
      ...(args.status !== undefined ? { status: args.status } : {}),
      ...(args.starred !== undefined ? { starred: args.starred } : {}),
      ...(args.clientVisible !== undefined ? { clientVisible: args.clientVisible } : {}),
      ...(args.clientStarred !== undefined ? { clientStarred: args.clientStarred } : {}),
      ...(args.due !== undefined ? { due: args.due ?? undefined } : {}),
      ...(args.adminId !== undefined ? { adminId: args.adminId ?? undefined } : {}),
      updated: Date.now()
    });
  }
});

// Client Functions

export const clientList = query({
  args: {},
  handler: async (ctx) => {
    // Obtain Organization
    const organization = await getClientOrganization(ctx);
    if (!organization) return null;

    // Obtain Tasks
    const tasks = await ctx.db
      .query('tasks')
      .withIndex('by_organizationId_clientVisible', (q) => q.eq('organizationId', organization._id).eq('clientVisible', true))
      .collect();

    // Return Tasks
    return tasks.map(toClient);
  }
});

export const clientUpdate = mutation({
  args: {
    id: v.id('tasks'),
    clientStarred: v.boolean()
  },
  handler: async (ctx, args) => {
    // Verify Organization
    const organization = await verifyClientOrganization(ctx);

    // Obtain Task
    const task = await ctx.db.get(args.id);
    if (!task) throw new ConvexError('Task not found');

    // Check Access
    if (task.organizationId !== organization._id || !task.clientVisible) {
      throw new ConvexError('Unauthorized');
    }

    // Update Task
    await ctx.db.patch(args.id, { clientStarred: args.clientStarred, updated: Date.now() });
  }
});
