'use client';

import { useAuth } from '@clerk/nextjs';
import { SendIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { ListSection } from '@workspace/layout/components/list-section';
import { useCalendar } from '@workspace/layout/hooks/use-calendar';
import { usePages } from '@workspace/layout/hooks/use-pages';
import { useParams } from '@workspace/layout/hooks/use-params';
import { PostsCalendar } from '@workspace/publishing/components/posts-calendar';
import { PostsGrid } from '@workspace/publishing/components/posts-grid';
import { PostsView } from '@workspace/publishing/components/posts-view';
import { postsStatuses } from '@workspace/publishing/utils/posts-data';
import { findOption } from '@workspace/ui/lib/find-option';

export default function Page() {
  const { isLoaded } = useAuth();

  const [searchFilter, setSearchFilter] = useParams('search');
  const [statusFilter, setStatusFilter] = useParams('status');
  const [view, setView] = useParams('view');

  const isCalendar = view === 'calendar';
  const status = findOption(postsStatuses, statusFilter);
  const { records: posts, pages } = usePages(api.posts.clientBrowse, isCalendar ? 'skip' : { search: searchFilter.trim(), status });
  const calendar = useCalendar(api.posts.clientList, isLoaded && isCalendar ? {} : 'skip');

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
            path="/posts"
          />
        )
      }
      renderAction={(variant) =>
        variant === 'outline' && (
          <PostsView
            isCalendar={isCalendar}
            onViewChange={setView}
          />
        )
      }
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
