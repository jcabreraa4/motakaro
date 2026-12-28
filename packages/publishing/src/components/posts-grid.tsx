import type { Route } from 'next';

import { FastLink } from '@fast-link/next';
import { SendIcon } from 'lucide-react';

import type { ClientPost } from '@workspace/backend/schema';
import { MultimediaPreview } from '@workspace/multimedia/components/multimedia-preview';
import { PostsInfo } from '@workspace/publishing/components/posts-info';
import { RenderPoster } from '@workspace/render/components/render-poster';
import { DataGrid } from '@workspace/ui/components/custom/data-grid';
import type { LoadMoreProps } from '@workspace/ui/components/custom/load-more';

// Its First File, or Its Text
function PostsThumbnail({ post }: { post: ClientPost }) {
  const [file] = post.files;

  if (file) {
    return (
      <MultimediaPreview
        src={file.url}
        type={file.type}
      />
    );
  }

  return (
    <div className="aspect-video overflow-hidden rounded-md border bg-sidebar">
      {post.content ? (
        <div className="p-4">
          <p className="line-clamp-5 text-sm leading-relaxed wrap-break-word whitespace-pre-wrap">{post.content}</p>
        </div>
      ) : (
        <RenderPoster
          icon={SendIcon}
          text="No Content"
        />
      )}
    </div>
  );
}

interface PostsGridProps<T extends ClientPost> {
  posts: T[];
  pages: LoadMoreProps;
  path: string; // Page With All of Them
  isStarred?: (post: T) => boolean;
  renderMenu?: (post: T) => React.ReactNode;
}

export function PostsGrid<T extends ClientPost>({ posts, pages, path, isStarred = () => false, renderMenu }: PostsGridProps<T>) {
  return (
    <DataGrid
      records={posts}
      pages={pages}
      isStarred={isStarred}
      renderItem={(post) => (
        <div className="flex flex-col gap-4">
          <FastLink href={`${path}/${post._id}` as Route}>
            <PostsThumbnail post={post} />
          </FastLink>
          <div className="flex items-start gap-3">
            <PostsInfo
              post={post}
              isStarred={isStarred(post)}
              className="flex-1"
            />
            {renderMenu?.(post)}
          </div>
        </div>
      )}
    />
  );
}
