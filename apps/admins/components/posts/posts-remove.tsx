import { useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Post } from '@workspace/backend/schema';
import { RemoveDialog } from '@workspace/layout/components/remove-dialog';

interface PostsRemoveProps {
  post: Post;
  onSuccess?: () => void;
  children: React.ReactNode;
}

export function PostsRemove({ post, onSuccess, children }: PostsRemoveProps) {
  const removePost = useMutation(api.posts.remove);

  const isPublished = post.results.some(({ published }) => published);

  return (
    <RemoveDialog
      noun="Post"
      description={isPublished ? 'It will stay published in its networks.' : undefined}
      onRemove={() => removePost({ id: post._id })}
      onSuccess={onSuccess}
    >
      {children}
    </RemoveDialog>
  );
}
