import { useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Post } from '@workspace/backend/schema';
import { showConvexError } from '@workspace/sentry/utils/show-error';
import { DetailField } from '@workspace/ui/components/custom/detail-field';
import { DetailRow } from '@workspace/ui/components/custom/detail-row';
import { Switch } from '@workspace/ui/components/switch';

// Never Published
export function PostsSettings({ post }: { post: Post }) {
  const updatePost = useMutation(api.posts.update);

  function handleUpdate(data: Partial<Pick<Post, 'name' | 'clientVisible'>>) {
    updatePost({ id: post._id, ...data }).catch(showConvexError);
  }

  return (
    <>
      <DetailField
        label="Name"
        value={post.name}
        onSave={(name) => handleUpdate({ name })}
      />
      {post.organizationId && (
        <DetailRow label="Visible">
          <Switch
            aria-label="Visible"
            checked={post.clientVisible}
            onCheckedChange={(clientVisible) => handleUpdate({ clientVisible })}
            className="mx-2 block"
          />
        </DetailRow>
      )}
    </>
  );
}
