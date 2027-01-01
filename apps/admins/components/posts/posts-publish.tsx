import { useAction } from 'convex/react';
import { SendIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Post } from '@workspace/backend/schema';
import { ActionDialog } from '@workspace/layout/components/action-dialog';

export function PostsPublish({ post, children }: { post: Post; children: React.ReactNode }) {
  const publishPost = useAction(api.posts.publish);

  const isRepeated = post.status === 'failed' && !!post.twitterThread?.length;

  return (
    <ActionDialog
      title="Publish Post"
      description={isRepeated ? 'The whole thread will be published again, so first delete what is already in X.' : 'It will be public in its networks now.'}
      icon={SendIcon}
      success="Publishing post."
      onAction={() => publishPost({ id: post._id })}
      trigger={children}
    />
  );
}
