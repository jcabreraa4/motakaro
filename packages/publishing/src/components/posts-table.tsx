import type { Route } from 'next';
import { useRouter } from 'next/navigation';

import { SendIcon } from 'lucide-react';

import type { ClientPost } from '@workspace/backend/schema';
import { PlatformIcon } from '@workspace/publishing/components/platform-icon';
import { PostsStatus } from '@workspace/publishing/components/posts-status';
import { getPostDate, getPostPlatforms } from '@workspace/publishing/utils/posts-data';
import { DataTable, type TablePages } from '@workspace/ui/components/custom/data-table';
import { type TableColumn, createColumns } from '@workspace/ui/lib/table-columns';

interface PostsColumnsOptions<T> {
  isStarred?: (post: T) => boolean; // Only in Admins
  renderMenu?: (post: T) => React.ReactNode; // Only in Admins
}

// Define Outside Components
export function createPostsColumns<T extends ClientPost>({ isStarred = () => false, renderMenu }: PostsColumnsOptions<T> = {}) {
  return createColumns<T>(({ accessor, name, updated, actions }) => [
    name({
      isStarred,
      getName: (post) => post.name || 'Untitled Post',
      renderIcon: () => <SendIcon />
    }),
    accessor((post) => getPostPlatforms(post).join(', '), {
      id: 'networks',
      header: 'Networks',
      enableSorting: false,
      meta: { className: 'hidden @2xl:table-cell' },
      cell: ({ row }) => {
        const platforms = getPostPlatforms(row.original);
        if (!platforms.length) return <span className="text-muted-foreground">None</span>;

        return (
          <div className="flex items-center gap-2 text-muted-foreground">
            {platforms.map((platform) => (
              <PlatformIcon
                key={platform}
                platform={platform}
              />
            ))}
          </div>
        );
      }
    }),
    accessor((post) => post.status, {
      id: 'status',
      header: 'Status',
      cell: ({ row }) => <PostsStatus status={row.original.status} />
    }),
    accessor((post) => post.date, {
      id: 'date',
      header: 'Date',
      meta: { className: 'hidden @3xl:table-cell' },
      cell: ({ row }) => <span className="text-muted-foreground">{getPostDate(row.original) ?? 'None'}</span>
    }),
    updated(),
    ...(renderMenu ? [actions(renderMenu)] : [])
  ]);
}

interface PostsTableProps<T extends ClientPost> {
  columns: TableColumn<T>[];
  posts: T[];
  pages: TablePages;
  path: string; // Page with All of Them
  renderSelection?: (posts: T[]) => React.ReactNode; // Only in Admins
}

export function PostsTable<T extends ClientPost>({ columns, posts, pages, path, renderSelection }: PostsTableProps<T>) {
  const { push } = useRouter();

  return (
    <DataTable
      columns={columns}
      records={posts}
      pages={pages}
      onOpen={(post) => push(`${path}/${post._id}` as Route)}
      renderSelection={renderSelection}
    />
  );
}
