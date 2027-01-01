import { useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { PostData } from '@workspace/backend/schema';
import { MainFields } from '@workspace/layout/components/main-fields';
import { RecordSheet } from '@workspace/layout/components/record-sheet';

import { ClientsFields } from '@/components/clients/clients-fields';

interface PostsUpdateProps {
  post: PostData;
  children: React.ReactNode;
}

export function PostsUpdate({ post, children }: PostsUpdateProps) {
  const updatePost = useMutation(api.posts.update);

  const original = { name: post.name, note: post.note, starred: post.starred, clientVisible: post.clientVisible };

  return (
    <RecordSheet
      noun="Post"
      action="update"
      original={original}
      onSave={(info) => updatePost({ id: post._id, ...info })}
      trigger={children}
      clientFields={
        !!post.organizationId &&
        ((info, setInfo) => (
          <ClientsFields
            info={info}
            setInfo={setInfo}
            original={original}
          />
        ))
      }
    >
      {(info, setInfo) => (
        <MainFields
          noun="Post"
          info={info}
          setInfo={setInfo}
          original={original}
        />
      )}
    </RecordSheet>
  );
}
