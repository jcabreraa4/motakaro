'use client';

import type { Preloaded } from 'convex/react';
import { SendIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { RecordPage } from '@workspace/layout/components/record-page';
import { RecordSection } from '@workspace/layout/components/record-section';
import { PostsDetails } from '@workspace/publishing/components/posts-details';
import { PostsPreview } from '@workspace/publishing/components/posts-preview';

interface PostsPageProps {
  preloaded: Preloaded<typeof api.posts.clientGet>;
}

export function PostsPage({ preloaded }: PostsPageProps) {
  return (
    <RecordPage
      preloaded={preloaded}
      icon={SendIcon}
      noun="Post"
      title="Posts"
      path="/posts"
      getName={(post) => post.name}
    >
      {(post) => (
        <RecordSection
          aside={
            <>
              <h1 className="truncate text-2xl leading-11 font-semibold">{post.name || 'Untitled Post'}</h1>
              <PostsDetails post={post} />
            </>
          }
        >
          <PostsPreview post={post} />
        </RecordSection>
      )}
    </RecordPage>
  );
}
