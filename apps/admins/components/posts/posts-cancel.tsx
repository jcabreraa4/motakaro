import { useMutation } from 'convex/react';
import { CalendarXIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Post } from '@workspace/backend/schema';
import { ActionDialog } from '@workspace/layout/components/action-dialog';

export function PostsCancel({ post, children }: { post: Post; children: React.ReactNode }) {
  const cancelPost = useMutation(api.posts.cancel);

  return (
    <ActionDialog
      isDestructive
      title="Cancel Post"
      description="It will go back to a draft."
      icon={CalendarXIcon}
      success="Post cancelled successfully."
      onAction={() => cancelPost({ id: post._id })}
      trigger={children}
    />
  );
}
