import { SendIcon } from 'lucide-react';

import { AgentsRecord } from '@workspace/agents/components/agents-record';
import type { ClientPost } from '@workspace/backend/schema';
import { PostsStatus } from '@workspace/publishing/components/posts-status';
import { getPostDate } from '@workspace/publishing/utils/posts-data';

interface PostsItemProps {
  post: ClientPost;
  isStarred?: boolean;
  actions?: React.ReactNode;
  onOpen: () => void;
}

// In the Chat
export function PostsItem({ post, isStarred, actions, onOpen }: PostsItemProps) {
  return (
    <AgentsRecord
      icon={SendIcon}
      image={post.files.find(({ type }) => type.startsWith('image/'))?.url}
      title={post.name || 'Untitled Post'}
      description={getPostDate(post) ?? post.content}
      isStarred={isStarred}
      actions={
        <>
          <PostsStatus status={post.status} />
          {actions}
        </>
      }
      onOpen={onOpen}
    />
  );
}
