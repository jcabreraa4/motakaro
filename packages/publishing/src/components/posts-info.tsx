import { GlobeIcon, SendIcon, StarIcon } from 'lucide-react';

import type { ClientPost } from '@workspace/backend/schema';
import { PlatformIcon } from '@workspace/publishing/components/platform-icon';
import { getPostDate, getPostPlatforms } from '@workspace/publishing/utils/posts-data';
import { CornerIcon } from '@workspace/ui/components/custom/corner-icon';
import { cn } from '@workspace/ui/lib/utils';

interface PostsInfoProps {
  post: ClientPost;
  isStarred?: boolean;
  className?: string;
}

export function PostsInfo({ post, isStarred, className }: PostsInfoProps) {
  const date = getPostDate(post);

  return (
    <div className={cn('flex h-13 min-w-0 flex-col gap-1', className)}>
      <div className="flex items-center">
        <div className="min-w-9">
          <div className="relative w-fit">
            <SendIcon />
            {post.status === 'published' && (
              <CornerIcon
                icon={GlobeIcon}
                label="Published"
                className="-top-1.5 bottom-auto fill-motakaro"
              />
            )}
            {isStarred && (
              <CornerIcon
                icon={StarIcon}
                label="Starred"
              />
            )}
          </div>
        </div>
        <p className="truncate text-lg font-semibold">{post.name || 'Untitled Post'}</p>
      </div>
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <p className={cn('truncate', post.status === 'failed' && 'text-destructive')}>
          <span className="capitalize">{post.status}</span>
          {date && ` · ${date}`}
        </p>
        {getPostPlatforms(post).map((platform) => (
          <PlatformIcon
            key={platform}
            platform={platform}
            className="size-3.5 shrink-0"
          />
        ))}
      </div>
    </div>
  );
}
