'use client';

import { SendIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { ListSection } from '@workspace/layout/components/list-section';
import { usePages } from '@workspace/layout/hooks/use-pages';
import { useParams } from '@workspace/layout/hooks/use-params';
import { PostsGrid } from '@workspace/publishing/components/posts-grid';
import { postsStatuses } from '@workspace/publishing/utils/posts-data';
import { findOption } from '@workspace/ui/lib/find-option';

export default function Page() {
  const [searchFilter, setSearchFilter] = useParams('search');
  const [statusFilter, setStatusFilter] = useParams('status');

  const status = findOption(postsStatuses, statusFilter);
  const { records: posts, pages } = usePages(api.posts.clientBrowse, { search: searchFilter.trim(), status });

  return (
    <ListSection
      icon={SendIcon}
      title="Posts"
      records={posts}
      search={searchFilter}
      onSearch={setSearchFilter}
      filter={{ options: postsStatuses, value: statusFilter, onValueChange: setStatusFilter }}
    >
      {(posts) => (
        <PostsGrid
          posts={posts}
          pages={pages}
          path="/posts"
        />
      )}
    </ListSection>
  );
}
