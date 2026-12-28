import { useEffect, useState } from 'react';

import { type PaginatedQueryArgs, type PaginatedQueryItem, type PaginatedQueryReference, usePaginatedQuery } from 'convex/react';

import type { TablePages } from '@workspace/ui/components/custom/data-table';

const pageSize = 50;

// Long Lists That Arrive in Parts, Undefined Until the First One
export function usePages<Query extends PaginatedQueryReference>(query: Query, args: Omit<PaginatedQueryArgs<Query>, 'sort'> | 'skip') {
  const [sort, setSort] = useState<TablePages['sort']>();
  const { results, status, loadMore } = usePaginatedQuery(query, (args === 'skip' ? args : { ...args, sort }) as PaginatedQueryArgs<Query> | 'skip', { initialNumItems: pageSize });

  // Some Parts Have No Matches
  const isEmpty = status === 'CanLoadMore' && results.length === 0;
  const isLoading = status === 'LoadingFirstPage' || isEmpty || (status === 'LoadingMore' && results.length === 0);
  useEffect(() => {
    if (isEmpty) loadMore(pageSize);
  }, [isEmpty, loadMore]);

  // Keep the Last Results While the Next Ones Arrive, Never Those of Another Organization
  const { search, organizationId: scope } = args as Record<string, unknown>;
  const [last, setLast] = useState<{ scope: unknown; results: PaginatedQueryItem<Query>[] }>();
  if (!isLoading && (last?.results !== results || last.scope !== scope)) setLast({ scope, results });

  const pages: TablePages = {
    hasMore: status === 'CanLoadMore' || status === 'LoadingMore',
    loadMore: () => loadMore(pageSize),
    sort,
    onSort: search ? undefined : setSort
  };

  return { records: isLoading ? (last && last.scope === scope ? last.results : undefined) : results, pages };
}
