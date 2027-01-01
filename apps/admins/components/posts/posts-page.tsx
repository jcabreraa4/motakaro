'use client';

import { type Preloaded, useMutation } from 'convex/react';
import { SendIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { RecordNote } from '@workspace/layout/components/record-note';
import { RecordPage } from '@workspace/layout/components/record-page';
import { RecordSection } from '@workspace/layout/components/record-section';
import { PostsDetails } from '@workspace/publishing/components/posts-details';
import { PostsPreview } from '@workspace/publishing/components/posts-preview';

import { PostsActions } from '@/components/posts/posts-actions';
import { PostsEditor } from '@/components/posts/posts-editor';
import { PostsSettings } from '@/components/posts/posts-settings';
import { useLocation } from '@/hooks/use-location';
import { useOrganizations } from '@/hooks/use-organizations';

interface PostsPageProps {
  preloaded: Preloaded<typeof api.posts.get>;
}

export function PostsPage({ preloaded }: PostsPageProps) {
  const { base } = useLocation();
  const { organizationId } = useOrganizations();
  const updatePost = useMutation(api.posts.update);

  return (
    <RecordPage
      preloaded={preloaded}
      icon={SendIcon}
      noun="Post"
      title="Posts"
      path={`${base}/posts`}
      getName={(post) => post.name}
      canOpen={(post) => post.organizationId === organizationId} // Hide Other Organizations
    >
      {(post) => {
        const isOpen = post.status !== 'publishing' && post.status !== 'published'; // Can Still Change

        return (
          <RecordSection
            title={post.name || 'Untitled Post'}
            details={
              <>
                <PostsSettings post={post} />
                <PostsDetails post={post} />
              </>
            }
            actions={isOpen && <PostsActions post={post} />}
            note={
              <RecordNote
                value={post.note}
                onSave={(note) => updatePost({ id: post._id, note })}
              />
            }
          >
            {isOpen ? <PostsEditor post={post} /> : <PostsPreview post={post} />}
          </RecordSection>
        );
      }}
    </RecordPage>
  );
}
