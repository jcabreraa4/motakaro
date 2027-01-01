import type { PaginationOptions, PaginationResult } from 'convex/server';

import type { RecordsContext } from '@workspace/records/workspace';

const maxRecords = 1000;

// Reads the First Pages
export async function listPages<T>(ctx: Pick<RecordsContext, 'isCut'>, getPage: (paginationOpts: PaginationOptions) => Promise<PaginationResult<T>>) {
  const records: T[] = [];
  let cursor: string | null = null;
  let isDone = false;

  while (!isDone && records.length < maxRecords) {
    const result: PaginationResult<T> = await getPage({ numItems: 200, cursor });
    records.push(...result.page);
    cursor = result.continueCursor;
    isDone = result.isDone;
  }

  // Warn the Agent
  if (!isDone) ctx.isCut = true;
  return records;
}
