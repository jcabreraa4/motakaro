import { useState } from 'react';

import { useMutation } from 'convex/react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { PostData } from '@workspace/backend/schema';
import { PostsPreview } from '@workspace/publishing/components/posts-preview';
import { showConvexError } from '@workspace/sentry/utils/show-error';
import { TitledSection } from '@workspace/ui/components/custom/titled-section';

import { PostsAccounts } from '@/components/posts/posts-accounts';
import { PostsAttach } from '@/components/posts/posts-attach';
import { PostsField } from '@/components/posts/posts-field';
import { PostsFiles } from '@/components/posts/posts-files';
import { PostsThread } from '@/components/posts/posts-thread';

type PostContent = Partial<Pick<PostData, 'content' | 'twitterContent' | 'twitterThread' | 'accountIds' | 'fileIds'>>;

// Preview While Writing
export function PostsEditor({ post }: { post: PostData }) {
  // Optimistic Update
  const updatePost = useMutation(api.posts.update).withOptimisticUpdate((store, { id, ...content }) => {
    const current = store.getQuery(api.posts.get, { id });
    if (current) store.setQuery(api.posts.get, { id }, { ...current, ...content });
  });

  const [draft, setDraft] = useState<Pick<PostContent, 'content' | 'twitterContent' | 'twitterThread'>>({});

  const platforms = post.accounts.map(({ platform }) => platform);
  const hasTwitter = platforms.includes('twitter');
  const isOnlyTwitter = platforms.length !== 0 && platforms.every((platform) => platform === 'twitter');

  function handleUpdate(content: PostContent) {
    setDraft({});
    updatePost({ id: post._id, ...content })
      .then(() => post.status === 'scheduled' && toast.info('Schedule it again.')) // Changes Return to Draft
      .catch(showConvexError);
  }

  return (
    <div className="grid gap-8 @6xl:grid-cols-2">
      <div className="flex min-w-0 flex-col gap-8">
        <PostsAccounts
          post={post}
          onUpdate={(accountIds) => handleUpdate({ accountIds })}
        />
        <TitledSection title="Text">
          <PostsField
            label="Text"
            value={post.content}
            placeholder="Write a post..."
            platform={isOnlyTwitter ? 'twitter' : 'linkedin'}
            onChange={(content) => setDraft({ ...draft, content })}
            onSave={(content) => handleUpdate({ content })}
            tools={
              <PostsAttach
                post={post}
                onUpdate={(fileIds) => handleUpdate({ fileIds })}
              />
            }
          >
            <PostsFiles
              post={post}
              onUpdate={(fileIds) => handleUpdate({ fileIds })}
            />
          </PostsField>
        </TitledSection>
        {(post.twitterContent || (hasTwitter && !isOnlyTwitter)) && (
          <TitledSection title="Text for X">
            <PostsField
              label="Text for X"
              value={post.twitterContent}
              placeholder="Same as Text"
              platform="twitter"
              onChange={(twitterContent) => setDraft({ ...draft, twitterContent })}
              onSave={(twitterContent) => handleUpdate({ twitterContent })}
            />
          </TitledSection>
        )}
        {(hasTwitter || !!post.twitterThread?.length) && (
          <PostsThread
            thread={post.twitterThread ?? []}
            onChange={(twitterThread) => setDraft({ ...draft, twitterThread })}
            onSave={(twitterThread) => handleUpdate({ twitterThread })}
          />
        )}
      </div>
      <PostsPreview post={{ ...post, ...draft }} />
    </div>
  );
}
