import { useState } from 'react';

import { type PaginatedQueryArgs, type PaginatedQueryItem, type PaginatedQueryReference, usePaginatedQuery } from 'convex/react';

const pageSize = 50;

// Long Lists Arrive in Parts, Undefined Until the First One
export function usePages<Query extends PaginatedQueryReference>(query: Query, args: PaginatedQueryArgs<Query> | 'skip') {
  const { results, status, loadMore } = usePaginatedQuery(query, args, { initialNumItems: pageSize });
  const isLoading = status === 'LoadingFirstPage';

  // Keep the Last Results While the Next Search or Sort Arrives, Never Those of Another List
  const scope = JSON.stringify({ ...(args as object), search: undefined, sort: undefined });
  const [last, setLast] = useState<{ scope: string; results: PaginatedQueryItem<Query>[] }>();
  if (!isLoading && (last?.results !== results || last.scope !== scope)) setLast({ scope, results });

  return {
    records: isLoading ? (last?.scope === scope ? last.results : undefined) : results,
    hasMore: status === 'CanLoadMore' || status === 'LoadingMore',
    loadMore: () => loadMore(pageSize)
  };
}
