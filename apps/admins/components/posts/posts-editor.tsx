import { useMutation } from 'convex/react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { PostData } from '@workspace/backend/schema';
import { showConvexError } from '@workspace/sentry/utils/show-error';

import { PostsAccounts } from '@/components/posts/posts-accounts';
import { PostsFiles } from '@/components/posts/posts-files';
import { PostsText } from '@/components/posts/posts-text';

const limits = { linkedin: 3000, twitter: 280 };

type PostContent = Partial<Pick<PostData, 'content' | 'twitterContent' | 'accountIds' | 'fileIds'>>;

export function PostsEditor({ post }: { post: PostData }) {
  // Shown at Once, so Quick Changes Do Not Replace Each Other
  const updatePost = useMutation(api.posts.update).withOptimisticUpdate((store, { id, ...content }) => {
    const current = store.getQuery(api.posts.get, { id });
    if (current) store.setQuery(api.posts.get, { id }, { ...current, ...content });
  });

  const platforms = post.accounts.map(({ platform }) => platform);
  const isOnlyTwitter = platforms.length !== 0 && platforms.every((platform) => platform === 'twitter');

  function handleUpdate(content: PostContent) {
    updatePost({ id: post._id, ...content })
      .then(() => post.status === 'scheduled' && toast.info('Schedule it again.')) // Changes Go Back to a Draft
      .catch(showConvexError);
  }

  return (
    <>
      <PostsAccounts
        post={post}
        onUpdate={(accountIds) => handleUpdate({ accountIds })}
      />
      <PostsText
        key={`content-${post.content}`}
        title="Text"
        value={post.content}
        placeholder="What do you want to share?"
        limit={isOnlyTwitter ? limits.twitter : limits.linkedin}
        onUpdate={(content) => handleUpdate({ content })}
      />
      {(post.twitterContent || (platforms.includes('twitter') && !isOnlyTwitter)) && (
        <PostsText
          key={`twitter-${post.twitterContent}`}
          title="Text for X"
          value={post.twitterContent}
          placeholder="Same Text"
          limit={limits.twitter}
          onUpdate={(twitterContent) => handleUpdate({ twitterContent })}
        />
      )}
      <PostsFiles
        post={post}
        onUpdate={(fileIds) => handleUpdate({ fileIds })}
      />
    </>
  );
}
