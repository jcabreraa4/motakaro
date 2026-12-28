import { useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Post } from '@workspace/backend/schema';
import { showError } from '@workspace/sentry/utils/show-error';
import { DetailRow } from '@workspace/ui/components/custom/detail-row';
import { InlineField } from '@workspace/ui/components/custom/inline-field';
import { Switch } from '@workspace/ui/components/switch';

// What Is Not Published
export function PostsSettings({ post }: { post: Post }) {
  const updatePost = useMutation(api.posts.update);

  function handleUpdate(data: Partial<Pick<Post, 'name' | 'clientVisible'>>) {
    updatePost({ id: post._id, ...data }).catch(showError);
  }

  return (
    <>
      <DetailRow label="Name">
        <InlineField
          label="Name"
          value={post.name}
          placeholder="Add Name"
          onSave={(name) => handleUpdate({ name })}
        />
      </DetailRow>
      {post.organizationId && (
        <DetailRow label="Clients Visible">
          <Switch
            aria-label="Clients Visible"
            checked={post.clientVisible}
            onCheckedChange={(clientVisible) => handleUpdate({ clientVisible })}
            className="mx-2 block"
          />
        </DetailRow>
      )}
    </>
  );
}
