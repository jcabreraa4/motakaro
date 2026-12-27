import type { ToolContext } from 'eve/tools';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { listRecords } from '../tools/list-records';
import { removeRecord } from '../tools/remove-record';
import { updateRecord } from '../tools/update-record';
import { writeText } from '../tools/write-text';
import { recordSchema } from '../utils/record-schema';
import { type Workspace, defineSection } from '../workspace';

const update = vi.fn();

const records = [
  { _id: 'a', name: 'Reunión de Acme', date: '2026-12-28 16:00 Mon', clientVisible: false },
  { _id: 'b', name: 'Kickoff', date: '2026-12-30 10:00 Wed', clientVisible: true },
  { _id: 'c', name: 'Sin fecha', date: undefined, clientVisible: false }
];

const tasks = defineSection({
  name: 'task',
  list: async () => records,
  get: async (_, id) => records.find((record) => record._id === id),
  toRow: ({ _id, name, date }) => ({ id: _id, name, date }),
  create: { input: z.object({ name: z.string() }), run: async () => 'd' },
  update: { input: z.object({ name: z.string(), starred: z.boolean() }).partial(), isSensitive: ({ name }) => name === 'Secret', run: update },
  remove: async () => {}
});

const invoices = defineSection({ name: 'invoice', list: async () => [], get: async () => null, toRow: ({ _id }) => ({ id: _id }) });

const workspace: Workspace = {
  sections: { tasks, invoices },
  open: async () => ({ convex: {} as never, timeZone: 'Europe/Madrid', names: {} }),
  isShared: ({ clientVisible }) => !!clientVisible
};

const ctx = { session: {} } as ToolContext;

describe('list records', () => {
  const list = async (input: object) => {
    const { total, records } = (await listRecords(workspace).execute({ section: 'tasks', ...input } as never, ctx)) as { total: number; records: { id: string }[] };
    return { total, ids: records.map((record) => record.id).join('') };
  };

  it('searches without accents and in any order', async () => {
    expect(await list({ search: 'acme reunion' })).toEqual({ total: 1, ids: 'a' });
  });

  it('includes the last day and starts by the closest one', async () => {
    expect(await list({ from: '2026-12-28', to: '2026-12-30' })).toEqual({ total: 2, ids: 'ab' });
    expect(await list({ to: '2026-12-28' })).toEqual({ total: 1, ids: 'a' });
    expect(await list({})).toEqual({ total: 3, ids: 'bac' });
  });
});

describe('inputs', () => {
  it('only accepts the fields of each section', () => {
    const schema = recordSchema(workspace, 'create');
    expect(schema.safeParse({ section: 'tasks', name: 'New' }).success).toBe(true);
    expect(schema.safeParse({ section: 'tasks', name: 'New', color: 'red' }).success).toBe(false);
    expect(schema.safeParse({ section: 'invoices', name: 'New' }).success).toBe(false);
  });

  it('only deletes from the sections that allow it', () => {
    const schema = removeRecord(workspace).inputSchema as z.ZodType;
    expect(schema.safeParse({ section: 'tasks', id: 'a', reason: '' }).success).toBe(true);
    expect(schema.safeParse({ section: 'invoices', id: 'a', reason: '' }).success).toBe(false);
  });
});

describe('approvals', () => {
  const ask = (tool: { approval?: unknown }, toolInput: object) => (tool.approval as { request: (ctx: object) => unknown }).request({ session: {}, toolInput });
  const askUpdate = (id: string, data: object) => ask(updateRecord(workspace), { id, record: { section: 'tasks', ...data } });
  const askText = (id: string, change: object) => ask(writeText(workspace, ['tasks']), { section: 'tasks', id, change });

  it('asks only when the change reaches someone else', async () => {
    expect(await askUpdate('a', { name: 'New' })).toBe('not-applicable');
    expect(await askUpdate('b', { name: 'New' })).toBe('user-approval');
    expect(await askUpdate('b', { starred: true })).toBe('not-applicable');
    expect(await askUpdate('a', { clientVisible: true })).toBe('user-approval');
    expect(await askUpdate('a', { name: 'Secret' })).toBe('user-approval');
  });

  it('never replaces a written text without asking', async () => {
    expect(await askText('a', { action: 'add', markdown: 'Hi' })).toBe('not-applicable');
    expect(await askText('b', { action: 'add', markdown: 'Hi' })).toBe('user-approval');
    expect(await askText('a', { action: 'replace', from: '1', markdown: 'Hi' })).toBe('user-approval');
    expect(await askText('a', { action: 'delete', from: '1' })).toBe('user-approval');
  });
});
