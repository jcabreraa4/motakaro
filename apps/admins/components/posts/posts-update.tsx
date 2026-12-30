import { useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { PostData } from '@workspace/backend/schema';
import { RecordSheet } from '@workspace/layout/components/record-sheet';
import { SwitchField } from '@workspace/ui/components/custom/switch-field';
import { TextField } from '@workspace/ui/components/custom/text-field';
import { Separator } from '@workspace/ui/components/separator';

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
    >
      {(info, setInfo) => (
        <>
          <TextField
            label="Name"
            placeholder="Untitled Post"
            value={info.name}
            onValueChange={(name) => setInfo({ ...info, name })}
            isChanged={info.name !== original.name}
          />
          <TextField
            label="Note"
            value={info.note}
            onValueChange={(note) => setInfo({ ...info, note })}
            isChanged={info.note !== original.note}
            isMultiline
          />
          <SwitchField
            label="Starred"
            checked={info.starred}
            onCheckedChange={(starred) => setInfo({ ...info, starred })}
            isChanged={info.starred !== original.starred}
            className="hidden xl:flex"
          />
          {post.organizationId && (
            <>
              <Separator className="hidden xl:flex" />
              <SwitchField
                label="Clients Visible"
                checked={info.clientVisible}
                onCheckedChange={(clientVisible) => setInfo({ ...info, clientVisible })}
                isChanged={info.clientVisible !== original.clientVisible}
                className="hidden xl:flex"
              />
            </>
          )}
        </>
      )}
    </RecordSheet>
  );
}
