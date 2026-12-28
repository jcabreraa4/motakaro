'use client';

import type { Preloaded } from 'convex/react';
import { SendIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { RecordPage } from '@workspace/layout/components/record-page';
import { RecordSection } from '@workspace/layout/components/record-section';
import { PostsDetails } from '@workspace/publishing/components/posts-details';
import { PostsPreview } from '@workspace/publishing/components/posts-preview';
import { Separator } from '@workspace/ui/components/separator';

import { PostsActions } from '@/components/posts/posts-actions';
import { PostsEditor } from '@/components/posts/posts-editor';
import { PostsNote } from '@/components/posts/posts-note';
import { PostsSettings } from '@/components/posts/posts-settings';
import { useLocation } from '@/hooks/use-location';
import { useOrganizations } from '@/hooks/use-organizations';

interface PostsPageProps {
  preloaded: Preloaded<typeof api.posts.get>;
}

export function PostsPage({ preloaded }: PostsPageProps) {
  const { base } = useLocation();
  const { organizationId } = useOrganizations();

  return (
    <RecordPage
      preloaded={preloaded}
      icon={SendIcon}
      noun="Post"
      title="Posts"
      path={`${base}/posts`}
      getName={(post) => post.name}
      canOpen={(post) => post.organizationId === organizationId} // Hide Records From Other Organizations
    >
      {(post) => {
        const isOpen = post.status !== 'publishing' && post.status !== 'published'; // Can Still Change

        return (
          <RecordSection
            aside={
              <>
                <h1 className="truncate text-2xl leading-11 font-semibold">{post.name || 'Untitled Post'}</h1>
                {isOpen && <PostsActions post={post} />}
                <PostsDetails post={post}>
                  <PostsSettings post={post} />
                </PostsDetails>
                <Separator className="@3xl:hidden" />
                <PostsNote post={post} />
              </>
            }
          >
            {isOpen && <PostsEditor post={post} />}
            <PostsPreview post={post} />
          </RecordSection>
        );
      }}
    </RecordPage>
  );
}
