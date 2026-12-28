'use client';

import type { Route } from 'next';
import { useRouter } from 'next/navigation';

import { useAuth } from '@clerk/nextjs';
import { PlusIcon, SendIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { ListSection } from '@workspace/layout/components/list-section';
import { useCalendar } from '@workspace/layout/hooks/use-calendar';
import { usePages } from '@workspace/layout/hooks/use-pages';
import { useParams } from '@workspace/layout/hooks/use-params';
import { PostsCalendar } from '@workspace/publishing/components/posts-calendar';
import { PostsGrid } from '@workspace/publishing/components/posts-grid';
import { PostsView } from '@workspace/publishing/components/posts-view';
import { postsStatuses } from '@workspace/publishing/utils/posts-data';
import { Button } from '@workspace/ui/components/button';
import { findOption } from '@workspace/ui/lib/find-option';

import { PostsCreate } from '@/components/posts/posts-create';
import { PostsMenu } from '@/components/posts/posts-menu';
import { useLocation } from '@/hooks/use-location';
import { useOrganizations } from '@/hooks/use-organizations';

export default function Page() {
  const { push } = useRouter();
  const { isLoaded } = useAuth();
  const { base } = useLocation();
  const { organizationId } = useOrganizations();

  const [searchFilter, setSearchFilter] = useParams('search');
  const [statusFilter, setStatusFilter] = useParams('status');
  const [view, setView] = useParams('view');

  const isCalendar = view === 'calendar';
  const status = findOption(postsStatuses, statusFilter);
  const { records: posts, pages } = usePages(api.posts.browse, isCalendar ? 'skip' : { organizationId, search: searchFilter.trim(), status });
  const calendar = useCalendar(api.posts.list, isLoaded && isCalendar ? { organizationId } : 'skip');

  return (
    <ListSection
      icon={SendIcon}
      title="Posts"
      records={posts}
      search={searchFilter}
      onSearch={setSearchFilter}
      filter={{ options: postsStatuses, value: statusFilter, onValueChange: setStatusFilter }}
      view={
        isCalendar && (
          <PostsCalendar
            calendar={calendar}
            search={searchFilter}
            status={status}
            path={`${base}/posts`}
          />
        )
      }
      renderAction={(variant) => (
        <>
          {variant === 'outline' && (
            <PostsView
              isCalendar={isCalendar}
              onViewChange={setView}
            />
          )}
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
        </>
      )}
    >
      {(posts) => (
        <PostsGrid
          posts={posts}
          pages={pages}
          path={`${base}/posts`}
          isStarred={(post) => post.starred}
          renderMenu={(post) => <PostsMenu post={post} />}
        />
      )}
    </ListSection>
  );
}
