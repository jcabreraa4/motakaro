'use client';

import type { Route } from 'next';
import { useRouter } from 'next/navigation';

import { useMutation } from 'convex/react';
import { PlusIcon, SendIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { PostData } from '@workspace/backend/schema';
import { ListSection } from '@workspace/layout/components/list-section';
import { SelectionRemove } from '@workspace/layout/components/selection-remove';
import { usePages } from '@workspace/layout/hooks/use-pages';
import { useParams } from '@workspace/layout/hooks/use-params';
import { PostsTable, createPostsColumns } from '@workspace/publishing/components/posts-table';
import { postsStatuses } from '@workspace/publishing/utils/posts-data';
import { Button } from '@workspace/ui/components/button';
import { findOption } from '@workspace/ui/lib/find-option';

import { PostsCreate } from '@/components/posts/posts-create';
import { PostsMenu } from '@/components/posts/posts-menu';
import { useLocation } from '@/hooks/use-location';
import { useOrganizations } from '@/hooks/use-organizations';

const columns = createPostsColumns<PostData>({ isStarred: (post) => post.starred, renderMenu: (post) => <PostsMenu post={post} /> });

export default function Page() {
  const { push } = useRouter();
  const { base } = useLocation();
  const { organizationId } = useOrganizations();

  const removePost = useMutation(api.posts.remove);

  const [searchFilter, setSearchFilter] = useParams('search');
  const [statusFilter, setStatusFilter] = useParams('status');

  const status = findOption(postsStatuses, statusFilter);
  const { records: posts, pages } = usePages(api.posts.browse, { organizationId, search: searchFilter.trim(), status });

  return (
    <ListSection
      icon={SendIcon}
      title="Posts"
      records={posts}
      search={searchFilter}
      onSearch={setSearchFilter}
      filter={{ options: postsStatuses, value: statusFilter, onValueChange: setStatusFilter }}
      renderAction={(variant) => (
        <PostsCreate
          organizationId={organizationId}
          onSuccess={(id) => push(`${base}/posts/${id}` as Route)}
        >
          <Button
            variant={variant}
            className="min-w-50"
          >
            <PlusIcon />
            Create Post
          </Button>
        </PostsCreate>
      )}
    >
      {(posts) => (
        <PostsTable
          columns={columns}
          posts={posts}
          pages={pages}
          path={`${base}/posts`}
          renderSelection={(posts) => (
            <SelectionRemove
              records={posts}
              onRemove={removePost}
            />
          )}
        />
      )}
    </ListSection>
  );
}
