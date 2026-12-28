import { cloneElement } from 'react';

import { useMutation } from 'convex/react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { showError } from '@workspace/sentry/utils/show-error';

interface PostsCreateProps {
  organizationId?: Id<'organizations'>;
  onSuccess?: (id: Id<'posts'>) => void;
  children: React.ReactElement<{ onClick?: () => void }>;
}

// Starts as an Empty Draft
export function PostsCreate({ organizationId, onSuccess, children }: PostsCreateProps) {
  const createPost = useMutation(api.posts.create);

  function handleCreate() {
    createPost({ organizationId, name: '', note: '', starred: false, clientVisible: false })
      .then((id) => {
        toast.success('Post created successfully.');
        onSuccess?.(id);
      })
      .catch(showError);
  }

  return cloneElement(children, { onClick: handleCreate });
}
