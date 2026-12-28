import { useQuery } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import { PostsPreview } from '@workspace/publishing/components/posts-preview';

// Preview Before Approving
export function PostsApproval({ id }: { id: string }) {
  const post = useQuery(api.posts.get, { id });
  if (!post) return null;

  return (
    <div className="max-h-96 overflow-y-auto">
      <PostsPreview post={post} />
    </div>
  );
}
