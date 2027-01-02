import type { ToolContext } from 'eve/tools';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import type { Permission } from '@workspace/backend/schema';

import { createRecord } from '../tools/create-record';
import { importRecords } from '../tools/import-records';
import { listRecords } from '../tools/list-records';
import { openPage } from '../tools/open-page';
import { removeRecord } from '../tools/remove-record';
import { updateRecord } from '../tools/update-record';
import { writeText } from '../tools/write-text';
import { listPages } from '../utils/list-pages';
import { recordSchema } from '../utils/record-schema';
import { type Workspace, defineSection } from '../workspace';

const update = vi.fn();
const remove = vi.fn();
const insert = vi.fn(async () => 1);

const records = [
  { _id: 'a', name: 'Reunión de Acme', date: '2026-12-28 16:00 Mon', status: 'pending', clientVisible: false },
  { _id: 'b', name: 'Kickoff', date: '2026-12-30 10:00 Wed', clientVisible: true },
  { _id: 'c', name: 'Sin fecha', date: undefined, clientVisible: false }
];

const tasks = defineSection({
  name: 'task',
  list: async () => records,
  get: async (_, id) => records.find((record) => record._id === id),
  toRow: ({ _id, name, date, status }) => ({ id: _id, name, date, status }),
  create: { input: z.object({ name: z.string(), clientVisible: z.boolean().optional() }), run: async () => 'd' },
  update: { input: z.object({ name: z.string(), note: z.string(), starred: z.boolean() }).partial(), isSensitive: ({ name }) => name === 'Secret', toPrompt: ({ name }) => (name === 'Secret' ? 'Keep this secret?' : undefined), run: update },
  remove
});

// Clients See the Note
const companies = defineSection({ ...tasks, name: 'company', hasSharedNote: true, insert: { input: z.object({ items: z.array(z.object({ name: z.string() })).min(2) }), run: insert } });

const invoices = defineSection({ name: 'invoice', list: async () => [], get: async () => null, toRow: ({ _id }) => ({ id: _id }) });

let permission: Permission = 'ask';

const workspace: Workspace = {
  sections: { tasks, companies, invoices },
  open: async () => ({ convex: {} as never, timeZone: 'Europe/Madrid', names: {} }),
  getPermission: async () => permission,
  readPerson: async ({ attributes }) => String(attributes.person),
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

  it('leaves the search to the backend when there can be thousands', async () => {
    const list = vi.fn(async () => records);
    const people = defineSection({ ...tasks, hasSearch: true, list });
    const { total } = (await listRecords({ ...workspace, sections: { people } }).execute({ section: 'people', search: '600123456' } as never, ctx)) as { total: number };
    expect(total).toBe(3);
    expect(list).toHaveBeenCalledWith(expect.anything(), { search: '600123456' });
  });

  it('warns when there are too many records to read', async () => {
    const getPage = vi.fn(async () => ({ page: Array.from({ length: 200 }, () => records[0]!), isDone: false, continueCursor: 'next' }));
    const people = defineSection({ ...tasks, hasSearch: true, list: (ctx) => listPages(ctx, getPage) });
    const result = await listRecords({ ...workspace, sections: { people } }).execute({ section: 'people' } as never, ctx);
    expect(result).toMatchObject({ total: 1000, warning: expect.stringContaining('a search') });
    expect(getPage).toHaveBeenCalledTimes(5);
    expect(await listRecords(workspace).execute({ section: 'tasks' } as never, ctx)).toMatchObject({ warning: undefined });
  });

  it('filters by status', async () => {
    expect(await list({ status: 'pending' })).toEqual({ total: 1, ids: 'a' });
    expect(await list({ status: 'finished' })).toEqual({ total: 0, ids: '' });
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

  it('never saves dashes used as punctuation', () => {
    const accepts = (name: string) => (createRecord(workspace).inputSchema as unknown as z.ZodType).safeParse({ record: { section: 'tasks', name } }).success;
    expect(['Call Acme, today', 'Slides 1–3', 'B2B-first'].every(accepts)).toBe(true);
    expect(['Call Acme — today', 'Acme—today', 'Acme – today'].some(accepts)).toBe(false);
  });

  it('only deletes from the sections that allow it', () => {
    const schema = removeRecord(workspace).inputSchema as z.ZodType;
    expect(schema.safeParse({ section: 'tasks', ids: ['a'], reason: '' }).success).toBe(true);
    expect(schema.safeParse({ section: 'invoices', ids: ['a'], reason: '' }).success).toBe(false);
  });
});

describe('several records', () => {
  const run = (tool: { execute: unknown }, input: object) => (tool.execute as (input: object, ctx: ToolContext) => Promise<unknown>)(input, ctx);

  it('changes the ones it can and says which ones failed', async () => {
    const result = await run(updateRecord(workspace), { ids: ['a', 'z', 'c'], record: { section: 'tasks', name: 'New' } });
    expect(result).toMatchObject({ section: 'tasks', ids: ['a', 'c'], failed: [{ id: 'z' }] });
    expect(update).toHaveBeenCalledTimes(2);
    await expect(run(updateRecord(workspace), { ids: ['z'], record: { section: 'tasks', name: 'New' } })).rejects.toThrow('not found');
  });

  it('makes special changes one by one', async () => {
    await expect(run(updateRecord(workspace), { ids: ['a', 'b'], record: { section: 'tasks', name: 'Secret' } })).rejects.toThrow('one record');
  });

  it('deletes each one only once', async () => {
    expect(await run(removeRecord(workspace), { section: 'tasks', ids: ['a', 'a', 'b'], reason: '' })).toBe('Done');
    expect(remove).toHaveBeenCalledTimes(2);
  });

  it('creates a list and counts the repeated ones', async () => {
    const tool = importRecords(workspace);
    const schema = tool.inputSchema as unknown as z.ZodType;
    const items = [{ name: 'Acme' }, { name: 'Olmo' }];
    expect(schema.safeParse({ record: { section: 'companies', items } }).success).toBe(true);
    expect(schema.safeParse({ record: { section: 'tasks', items } }).success).toBe(false);
    expect(await run(tool, { record: { section: 'companies', items } })).toEqual({ section: 'companies', created: 1, repeated: 1 });
  });
});

describe('approvals', () => {
  const ask = (tool: { approval?: unknown }, toolInput: object) => (tool.approval as { request: (ctx: object) => unknown }).request({ session: {}, toolInput });
  const askCreate = (data: object) => ask(createRecord(workspace), { record: { section: 'tasks', name: 'New', ...data } });
  const askUpdate = (ids: string, data: object, section = 'tasks') => ask(updateRecord(workspace), { ids: [...ids], record: { section, ...data } });
  const askText = (id: string, change: object) => ask(writeText(workspace, ['tasks']), { section: 'tasks', id, change });

  it('asks only when the change reaches someone else', async () => {
    expect(await askUpdate('a', { name: 'New' })).toBe('not-applicable');
    expect(await askUpdate('b', { name: 'New' })).toBe('user-approval');
    expect(await askUpdate('ac', { name: 'New' })).toBe('not-applicable');
    expect(await askUpdate('ab', { name: 'New' })).toBe('user-approval');
    expect(await askUpdate('b', { starred: true })).toBe('not-applicable');
    expect(await askUpdate('a', { clientVisible: true })).toBe('user-approval');
    expect(await askUpdate('a', { name: 'Secret' })).toBe('user-approval');
  });

  it('asks with the words of the section when it has them', () => {
    const { prompt } = updateRecord(workspace).approval as unknown as { prompt: (ctx: object) => string };
    expect(prompt({ input: { ids: ['a'], record: { section: 'tasks', name: 'New' } } })).toBe('Update this task?');
    expect(prompt({ input: { ids: ['a', 'b'], record: { section: 'companies', name: 'New' } } })).toBe('Update these 2 companies?');
    expect(prompt({ input: { ids: ['a'], record: { section: 'tasks', name: 'Secret' } } })).toBe('Keep this secret?');
  });

  it('asks to change a note only when a client sees it', async () => {
    expect(await askUpdate('b', { note: 'Pays late' })).toBe('not-applicable');
    expect(await askUpdate('a', { note: 'Pays late' }, 'companies')).toBe('not-applicable');
    expect(await askUpdate('b', { note: 'Pays late' }, 'companies')).toBe('user-approval');
  });

  it('asks to create something shared and to delete anything', async () => {
    expect(await askCreate({})).toBe('not-applicable');
    expect(await askCreate({ clientVisible: true })).toBe('user-approval');
    expect(await ask(removeRecord(workspace), { section: 'tasks', ids: ['a'], reason: '' })).toBe('user-approval');
  });

  it('never replaces a written text without asking', async () => {
    expect(await askText('a', { action: 'add', markdown: 'Hi' })).toBe('not-applicable');
    expect(await askText('b', { action: 'add', markdown: 'Hi' })).toBe('user-approval');
    expect(await askText('a', { action: 'replace', from: '1', markdown: 'Hi' })).toBe('user-approval');
    expect(await askText('a', { action: 'delete', from: '1' })).toBe('user-approval');
  });

  it('is only answered by the person who asked', async () => {
    const { response } = removeRecord(workspace).approval as unknown as { response: (ctx: object) => Promise<{ status: string }> };
    const answer = async (asked: string | null, answered: string) => (await response({ request: { principal: asked && { attributes: { person: asked } } }, response: { principal: { attributes: { person: answered } } } })).status;
    expect(await answer('ana', 'ana')).toBe('allowed');
    expect(await answer('ana', 'luis')).toBe('rejected');
    expect(await answer(null, 'luis')).toBe('rejected');
  });

  it('follows the permission of the user', async () => {
    permission = 'full';
    expect(await askUpdate('b', { name: 'New' })).toBe('approved');
    expect(await askText('a', { action: 'delete', from: '1' })).toBe('approved');
    permission = 'read';
    expect(await askUpdate('a', { starred: true })).toMatchObject({ type: 'denied' });
    permission = 'ask';
    expect(await askUpdate('b', { name: 'New' })).toBe('user-approval');
  });
});

describe('open page', () => {
  const emitData = vi.fn();
  const open = (input: object) => openPage(workspace, { sections: { documents: 'tasks', overview: null } }).execute(input as never, { session: { auth: { current: { attributes: { userId: 'me' } } } }, emitData } as never);

  it('moves only the person who asks, and only to what exists', async () => {
    await open({ page: 'documents' });
    await open({ page: 'documents', id: 'a' });
    expect(emitData.mock.calls.map(([, value]) => value)).toEqual([
      { path: '/documents', userId: 'me' },
      { path: '/documents/a', userId: 'me' }
    ]);
    await expect(open({ page: 'documents', id: 'z' })).rejects.toThrow();
    await expect(open({ page: 'overview', id: 'a' })).rejects.toThrow();
    expect(emitData).toHaveBeenCalledTimes(2);
  });
});
