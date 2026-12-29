import { useMutation } from 'convex/react';
import { PenIcon, TrashIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { PostData } from '@workspace/backend/schema';
import { ActionsStar } from '@workspace/layout/components/actions-star';
import { ActionsItem } from '@workspace/ui/components/custom/actions-item';
import { ActionsMenu } from '@workspace/ui/components/custom/actions-menu';
import { ActionsOpen } from '@workspace/ui/components/custom/actions-open';
import { DropdownMenuSeparator } from '@workspace/ui/components/dropdown-menu';

import { PostsRemove } from '@/components/posts/posts-remove';
import { PostsUpdate } from '@/components/posts/posts-update';
import { useRecordPath } from '@/hooks/use-record-path';

export function PostsMenu({ post }: { post: PostData }) {
  const getPath = useRecordPath();
  const updatePost = useMutation(api.posts.update);

  return (
    <ActionsMenu>
      <PostsUpdate post={post}>
        <ActionsItem
          icon={PenIcon}
          label="Update Post"
          isKeptOpen
        />
      </PostsUpdate>
      <ActionsStar
        noun="Post"
        isStarred={post.starred}
        onUpdate={(starred) => updatePost({ id: post._id, starred })}
      />
      <ActionsOpen path={getPath('posts', post)} />
      {post.status !== 'publishing' && (
        <>
          <DropdownMenuSeparator />
          <PostsRemove post={post}>
            <ActionsItem
              icon={TrashIcon}
              label="Delete Post"
              isKeptOpen
            />
          </PostsRemove>
        </>
      )}
    </ActionsMenu>
  );
}
