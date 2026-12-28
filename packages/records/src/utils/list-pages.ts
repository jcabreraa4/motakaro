import type { PaginationOptions, PaginationResult } from 'convex/server';

// Reads a Long List in Parts, as Convex Limits What Each Query Returns
export async function listPages<T>(getPage: (paginationOpts: PaginationOptions) => Promise<PaginationResult<T>>) {
  const records: T[] = [];
  let cursor: string | null = null;
  let isDone = false;

  while (!isDone) {
    const result: PaginationResult<T> = await getPage({ numItems: 200, cursor });
    records.push(...result.page);
    cursor = result.continueCursor;
    isDone = result.isDone;
  }

  return records;
}
