import { type NamedTableInfo, type OrderedQuery, type PaginationResult, type Query, paginationOptsValidator } from 'convex/server';
import { type Infer, v } from 'convex/values';

import type { DataModel, Doc, TableNames } from './_generated/dataModel';
import type { QueryCtx } from './_generated/server';
import { matchesWords, toTerms } from './words';

// Lists Have Two Shapes, `browse` Arrives in Parts for What Has No Limit and `list` Is Short and Complete

export const pageArgs = {
  search: v.string(), // Words of the Record or Its Id
  sort: v.optional(v.object({ id: v.string(), desc: v.boolean() })), // Column, Searches Go by Relevance
  paginationOpts: paginationOptsValidator
};

type PageArgs = Infer<ReturnType<typeof v.object<typeof pageArgs>>>;
type BrowsedTable = { [Table in TableNames]: 'words' extends keyof Doc<Table> ? Table : never }[TableNames];

interface PageOptions<Table extends TableNames> {
  scope?: Partial<Doc<Table>>; // Whose Records Are
  filter?: Partial<Doc<Table>>; // Undefined Values Do Not Filter
  order?: string; // Without a Sort
}

const maxRows = 1000; // Read in Each Part When There Are Few Matches
const maxBytes = 4 * 1024 * 1024; // Documents Can Be Long

// Columns Sorted by Another Field
const fields: Record<string, string> = { name: 'words', organization: 'organizationWords', company: 'companyWords', assignees: 'assigneeWords', due: 'dueWords' };

export const emptyPage = { page: [], isDone: true, continueCursor: '' };

// The Names of the Indexes Are Built Here, so Convex Checks Them and Not TypeScript
interface IndexRange {
  eq: (name: string, value: unknown) => IndexRange;
  gte: (name: string, value: unknown) => IndexRange;
  lt: (name: string, value: unknown) => IndexRange;
}

interface IndexedTable {
  withIndex: (index: string, range: (query: IndexRange) => IndexRange) => unknown;
  withSearchIndex: (index: string, range: (query: { search: (name: string, terms: string) => IndexRange }) => IndexRange) => unknown;
}

function getTable(ctx: QueryCtx, table: TableNames) {
  return ctx.db.query(table) as unknown as IndexedTable;
}

function applyScope(query: IndexRange, scope: object) {
  return Object.entries(scope).reduce((query, [name, value]) => query.eq(name, value), query);
}

// Records of a Scope in the Order of a Field, the Name of the Index Has Both
export function select<Table extends TableNames>(ctx: QueryCtx, table: Table, scope: Partial<Doc<Table>>, field = '_creationTime', range = (query: IndexRange) => query) {
  const names = [...Object.keys(scope), field].filter((name) => name !== '_creationTime');
  const index = `by_${names.join('_') || 'creation_time'}`;
  return getTable(ctx, table).withIndex(index, (query) => range(applyScope(query, scope))) as Query<NamedTableInfo<DataModel, Table>>;
}

export async function getPage<Table extends BrowsedTable>(ctx: QueryCtx, table: Table, { search, sort, paginationOpts }: PageArgs, { scope = {}, filter = {}, order = 'starred_updated' }: PageOptions<Table> = {}): Promise<PaginationResult<Doc<Table>>> {
  const filters = Object.entries(filter).filter(([, value]) => value !== undefined);
  const isMatch = (record: Doc<Table>, entries: [string, unknown][]) => entries.every(([name, value]) => record[name as keyof Doc<Table>] === value);

  // Return Record
  const id = ctx.db.normalizeId(table, search);
  if (id) {
    const record = await ctx.db.get(id);
    return record && isMatch(record, [...Object.entries(scope), ...filters]) ? { ...emptyPage, page: [record] } : emptyPage;
  }

  // Return Matches, the Index Also Finds Records With Only Some of the Words
  if (search) {
    const matches = getTable(ctx, table).withSearchIndex('search_words', (query) => applyScope(query.search('words', toTerms(search)), scope)) as OrderedQuery<NamedTableInfo<DataModel, Table>>;
    const { page, ...result } = await matches.paginate(paginationOpts);
    return { ...result, page: page.filter((record) => isMatch(record, filters) && matchesWords(record.words ?? '', search)) };
  }

  // Return Records
  const records = select(ctx, table, scope, sort ? (fields[sort.id] ?? sort.id) : order).order(sort?.desc === false ? 'asc' : 'desc');
  const filtered = filters.length ? records.filter((q) => q.and(...filters.map(([name, value]) => q.eq(q.field(name as never), value as never)))) : records;
  return await filtered.paginate({ ...paginationOpts, maximumRowsRead: maxRows, maximumBytesRead: maxBytes });
}

export async function mapPage<Item, Result>({ page, ...result }: PaginationResult<Item>, map: (item: Item) => Result | Promise<Result>): Promise<PaginationResult<Result>> {
  return { ...result, page: await Promise.all(page.map(map)) };
}
