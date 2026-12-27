import { ConvexError, v } from 'convex/values';

import type { Doc, Id } from './_generated/dataModel';
import { type MutationCtx, type QueryCtx, mutation, query } from './_generated/server';
import { getClientOrganization, verifyAdminAuth, verifyClientOrganization } from './auth';
import { type ClientTask, type Task, tasksStatus } from './schema';

function getAssignments(ctx: QueryCtx | MutationCtx, taskId: Id<'tasks'>) {
  return ctx.db
    .query('assignments')
    .withIndex('by_taskId', (q) => q.eq('taskId', taskId))
    .collect();
}

async function toAdmin(ctx: QueryCtx, task: Doc<'tasks'>): Promise<Task> {
  const assignments = await getAssignments(ctx, task._id);
  return { ...task, adminIds: assignments.map((assignment) => assignment.adminId) };
}

async function setAssignments(ctx: MutationCtx, taskId: Id<'tasks'>, adminIds: Id<'admins'>[]) {
  // Obtain Changes
  const assignments = await getAssignments(ctx, taskId);
  const removed = assignments.filter((assignment) => !adminIds.includes(assignment.adminId));
  const added = [...new Set(adminIds)].filter((adminId) => !assignments.some((assignment) => assignment.adminId === adminId));

  // Update Assignments
  await Promise.all(removed.map((assignment) => ctx.db.delete(assignment._id)));
  await Promise.all(added.map((adminId) => ctx.db.insert('assignments', { taskId, adminId, updated: Date.now() })));
}

// Undefined Fields Are Not Sent by Convex
function toClient(task: Doc<'tasks'>): ClientTask {
  const visible = { ...task, note: undefined, starred: undefined }; // Internal Fields
  return visible;
}

export const list = query({
  args: {
    mine: v.optional(v.boolean()), // Open Tasks of Every Organization
    organizationId: v.optional(v.id('organizations'))
  },
  handler: async (ctx, args) => {
    // Verify Identity
    const identity = await verifyAdminAuth(ctx);

    // Return Own Tasks
    if (args.mine) {
      const admin = await ctx.db
        .query('admins')
        .withIndex('by_clerkId', (q) => q.eq('clerkId', identity.subject))
        .first();
      if (!admin) return [];

      const assignments = await ctx.db
        .query('assignments')
        .withIndex('by_adminId', (q) => q.eq('adminId', admin._id))
        .collect();
      const tasks = await Promise.all(assignments.map((assignment) => ctx.db.get(assignment.taskId)));
      const openTasks = tasks.filter((task) => task !== null).filter((task) => task.status !== 'finished');
      return await Promise.all(openTasks.map((task) => toAdmin(ctx, task)));
    }

    // Obtain Tasks
    const tasks = await ctx.db
      .query('tasks')
      .withIndex('by_organizationId_clientVisible', (q) => q.eq('organizationId', args.organizationId))
      .collect();

    // Return Tasks
    return await Promise.all(tasks.map((task) => toAdmin(ctx, task)));
  }
});

export const get = query({
  args: {
    id: v.string()
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Return Task
    const id = ctx.db.normalizeId('tasks', args.id);
    const task = id && (await ctx.db.get(id));
    return task && (await toAdmin(ctx, task));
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
    adminIds: v.array(v.id('admins')),
    organizationId: v.optional(v.id('organizations'))
  },
  handler: async (ctx, { adminIds, ...args }) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Create Task
    const id = await ctx.db.insert('tasks', { ...args, updated: Date.now() });
    await setAssignments(ctx, id, adminIds);
    return id;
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
    await setAssignments(ctx, args.id, []);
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
    adminIds: v.optional(v.array(v.id('admins')))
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
      updated: Date.now()
    });
    if (args.adminIds) await setAssignments(ctx, args.id, args.adminIds);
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

export const clientGet = query({
  args: {
    id: v.string()
  },
  handler: async (ctx, args) => {
    // Obtain Organization
    const organization = await getClientOrganization(ctx);
    if (!organization) return null;

    // Obtain Task
    const id = ctx.db.normalizeId('tasks', args.id);
    const task = id && (await ctx.db.get(id));
    if (!task) return null;

    // Check Access
    if (task.organizationId !== organization._id || !task.clientVisible) return null;

    // Return Task
    return toClient(task);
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
