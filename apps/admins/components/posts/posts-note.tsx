import { useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Post } from '@workspace/backend/schema';
import { showError } from '@workspace/sentry/utils/show-error';
import { InlineField } from '@workspace/ui/components/custom/inline-field';

export function PostsNote({ post }: { post: Post }) {
  const updatePost = useMutation(api.posts.update);

  function handleNote(note: string) {
    updatePost({ id: post._id, note }).catch(showError);
  }

  return (
    <InlineField
      isMultiline
      label="Note"
      value={post.note}
      placeholder="What is the goal of this post?"
      onSave={handleNote}
      className="min-h-40 resize-none leading-relaxed"
    />
  );
}
