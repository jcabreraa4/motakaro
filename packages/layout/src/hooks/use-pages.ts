import { useEffect, useState } from 'react';

import { useAuth } from '@clerk/nextjs';
import { type PaginatedQueryArgs, type PaginatedQueryItem, type PaginatedQueryReference, usePaginatedQuery } from 'convex/react';

import type { TablePages } from '@workspace/ui/components/custom/data-table';

// Lists in Parts
export function usePages<Query extends PaginatedQueryReference>(query: Query, args: Omit<PaginatedQueryArgs<Query>, 'sort'> | 'skip', pageSize = 50) {
  const { isLoaded } = useAuth();

  const [sort, setSort] = useState<TablePages['sort']>();
  const { results, status, loadMore } = usePaginatedQuery(query, (isLoaded && args !== 'skip' ? { ...args, sort } : 'skip') as PaginatedQueryArgs<Query> | 'skip', { initialNumItems: pageSize });

  // Skip Empty Parts
  const isEmpty = status === 'CanLoadMore' && results.length === 0;
  const isLoading = status === 'LoadingFirstPage' || isEmpty || (status === 'LoadingMore' && results.length === 0);
  useEffect(() => {
    if (isEmpty) loadMore(pageSize);
  }, [isEmpty, loadMore, pageSize]);

  // Keep Last Results
  const { search, organizationId } = args as Record<string, unknown>;
  const [last, setLast] = useState<{ organizationId: unknown; results: PaginatedQueryItem<Query>[] }>();
  if (!isLoading && (last?.results !== results || last.organizationId !== organizationId)) setLast({ organizationId, results });

  const pages: TablePages = {
    hasMore: status === 'CanLoadMore' || status === 'LoadingMore',
    loadMore: () => loadMore(pageSize),
    sort,
    onSort: search ? undefined : setSort
  };

  return { records: isLoading ? (last && last.organizationId === organizationId ? last.results : undefined) : results, pages };
}
