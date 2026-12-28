import { useQuery } from 'convex/react';

import { AgentsLoader } from '@workspace/agents/components/agents-record';
import { api } from '@workspace/backend/_generated/api';
import { PostsItem } from '@workspace/publishing/components/posts-item';

import { PostsMenu } from '@/components/posts/posts-menu';
import { useOpenRecord } from '@/hooks/use-open-record';

export function PostsRecord({ id }: { id: string }) {
  const post = useQuery(api.posts.get, { id });
  const openRecord = useOpenRecord();

  return (
    <AgentsLoader record={post}>
      {(post) => (
        <PostsItem
          post={post}
          isStarred={post.starred}
          actions={<PostsMenu post={post} />}
          onOpen={() => openRecord('posts', post)}
        />
      )}
    </AgentsLoader>
  );
}
