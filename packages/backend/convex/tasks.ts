import { ConvexError, v } from 'convex/values';

import type { Doc, Id } from './_generated/dataModel';
import { type MutationCtx, type QueryCtx } from './_generated/server';
import { adminMutation, adminQuery, clientMutation, clientQuery } from './functions';
import { type Task, tasksStatus } from './schema';
import { emptyPage, getPage, mapPage, pageArgs } from './utils/pages';
import { getClerkRecord, getClientRecord, getRecord, pickFields, verifyClientRecord, verifyRecord } from './utils/records';

const openStatuses = ['pending', 'ongoing'] as const;

function getAssignments(ctx: QueryCtx | MutationCtx, taskId: Id<'tasks'>) {
  return ctx.db
    .query('assignments')
    .withIndex('by_taskId', (q) => q.eq('taskId', taskId))
    .collect();
}

async function toAdmin(ctx: QueryCtx, task: Doc<'tasks'>): Promise<Task> {
  const assignments = await getAssignments(ctx, task._id);
  const person = task.personId && (await ctx.db.get(task.personId));
  return { ...task, adminIds: assignments.map((assignment) => assignment.adminId), person: person ? `${person.name} ${person.surname}`.trim() : undefined };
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

// Fields for Clients
function toClient(task: Doc<'tasks'>) {
  return pickFields(task, ['_id', '_creationTime', 'name', 'status', 'due', 'clientStarred', 'updated']);
}

export type ClientTask = ReturnType<typeof toClient>;

export const browse = adminQuery({
  args: {
    ...pageArgs,
    status: v.optional(tasksStatus),
    organizationId: v.optional(v.id('organizations'))
  },
  handler: async (ctx, { status, organizationId, ...args }) => {
    // Return Tasks
    const tasks = await getPage(ctx, 'tasks', args, { scope: { organizationId }, filter: { status }, order: 'starred_position' });
    return await mapPage(tasks, (task) => toAdmin(ctx, task));
  }
});

// Only the Open Ones
export const list = adminQuery({
  args: {
    mine: v.optional(v.boolean()), // Of Every Organization
    personId: v.optional(v.id('people')),
    organizationId: v.optional(v.id('organizations'))
  },
  handler: async (ctx, { mine, personId, organizationId }) => {
    // Return Own Tasks
    if (mine) {
      const admin = await getClerkRecord(ctx, 'admins', ctx.identity.subject);
      if (!admin) return [];

      // Read Open Tasks
      const tasks = await Promise.all(
        openStatuses.map((status) =>
          ctx.db
            .query('tasks')
            .withIndex('by_status', (q) => q.eq('status', status))
            .collect()
        )
      );
      const assignedTasks = await Promise.all(tasks.flat().map(async (task) => ({ task, assignments: await getAssignments(ctx, task._id) })));

      // Keep Assignment Order
      const ownTasks = assignedTasks
        .flatMap(({ task, assignments }) => {
          const own = assignments.find((assignment) => assignment.adminId === admin._id);
          return own ? [{ assigned: own._creationTime, task }] : [];
        })
        .sort((a, b) => a.assigned - b.assigned);
      return await Promise.all(ownTasks.map(({ task }) => toAdmin(ctx, task)));
    }

    // Return Prospect Tasks
    if (personId) {
      const tasks = await ctx.db
        .query('tasks')
        .withIndex('by_personId', (q) => q.eq('personId', personId))
        .collect();
      return await Promise.all(tasks.filter((task) => task.status !== 'finished').map((task) => toAdmin(ctx, task)));
    }

    // Return Organization Tasks
    const tasks = await Promise.all(
      openStatuses.map((status) =>
        ctx.db
          .query('tasks')
          .withIndex('by_organizationId_status', (q) => q.eq('organizationId', organizationId).eq('status', status))
          .collect()
      )
    );
    return await Promise.all(tasks.flat().map((task) => toAdmin(ctx, task)));
  }
});

export const get = adminQuery({
  args: {
    id: v.string()
  },
  handler: async (ctx, args) => {
    // Return Task
    const task = await getRecord(ctx, 'tasks', args.id);
    return task && (await toAdmin(ctx, task));
  }
});

export const create = adminMutation({
  args: {
    name: v.string(),
    note: v.string(),
    status: tasksStatus,
    starred: v.boolean(),
    clientVisible: v.boolean(),
    clientStarred: v.boolean(),
    due: v.optional(v.string()),
    adminIds: v.array(v.id('admins')),
    personId: v.optional(v.id('people')),
    organizationId: v.optional(v.id('organizations'))
  },
  handler: async (ctx, { adminIds, ...args }) => {
    // Verify Prospect
    const person = args.personId && (await verifyRecord(ctx, 'people', args.personId));
    if (person && person.organizationId !== args.organizationId) throw new ConvexError('Unauthorized');

    // Create Task
    const id = await ctx.db.insert('tasks', { ...args, updated: Date.now() });
    await setAssignments(ctx, id, adminIds);
    return id;
  }
});

export const remove = adminMutation({
  args: {
    id: v.id('tasks')
  },
  handler: async (ctx, args) => {
    // Verify Task
    await verifyRecord(ctx, 'tasks', args.id);

    // Remove Task
    await setAssignments(ctx, args.id, []);
    await ctx.db.delete(args.id);
  }
});

export const update = adminMutation({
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
  handler: async (ctx, { id, due, adminIds, ...args }) => {
    // Verify Task
    await verifyRecord(ctx, 'tasks', id);

    // Update Task
    await ctx.db.patch(id, {
      ...args,
      ...(due !== undefined ? { due: due ?? undefined } : {}),
      updated: Date.now()
    });
    if (adminIds) await setAssignments(ctx, id, adminIds);
  }
});

// Client Functions

export const clientBrowse = clientQuery({
  args: {
    ...pageArgs,
    status: v.optional(tasksStatus)
  },
  handler: async (ctx, { status, ...args }) => {
    if (!ctx.organization) return emptyPage;

    // Return Tasks
    const tasks = await getPage(ctx, 'tasks', args, { scope: { organizationId: ctx.organization._id, clientVisible: true }, filter: { status }, order: 'clientStarred_position' });
    return await mapPage(tasks, toClient);
  }
});

// Only the Open Ones
export const clientList = clientQuery({
  args: {},
  handler: async (ctx) => {
    const { organization } = ctx;
    if (!organization) return null;

    // Return Tasks
    const tasks = await Promise.all(
      openStatuses.map((status) =>
        ctx.db
          .query('tasks')
          .withIndex('by_organizationId_clientVisible_status', (q) => q.eq('organizationId', organization._id).eq('clientVisible', true).eq('status', status))
          .collect()
      )
    );
    return tasks.flat().map(toClient);
  }
});

export const clientGet = clientQuery({
  args: {
    id: v.string()
  },
  handler: async (ctx, args) => {
    // Obtain Task
    const task = await getClientRecord(ctx, 'tasks', args.id);

    // Return Task
    return task && toClient(task);
  }
});

export const clientUpdate = clientMutation({
  args: {
    id: v.id('tasks'),
    clientStarred: v.boolean()
  },
  handler: async (ctx, args) => {
    // Verify Task
    await verifyClientRecord(ctx, 'tasks', args.id);

    // Update Task
    await ctx.db.patch(args.id, { clientStarred: args.clientStarred, updated: Date.now() });
  }
});
