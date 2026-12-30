import { useAction, useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { MediaFile } from '@workspace/backend/schema';
import { RecordSheet } from '@workspace/layout/components/record-sheet';
import { SwitchField } from '@workspace/ui/components/custom/switch-field';
import { TextField } from '@workspace/ui/components/custom/text-field';
import { Separator } from '@workspace/ui/components/separator';

interface MultimediaUpdateProps {
  file: MediaFile;
  onSuccess?: () => void;
  children: React.ReactNode;
}

export function MultimediaUpdate({ file, onSuccess, children }: MultimediaUpdateProps) {
  const updateFile = useMutation(api.multimedia.update);
  const moveFile = useAction(api.multimedia.move);

  const original = { name: file.name, note: file.note, starred: file.starred, isPublic: file.bucket === 'public', clientVisible: file.clientVisible, clientStarred: file.clientStarred };

  async function handleSave({ isPublic, ...info }: typeof original) {
    await updateFile({ id: file._id, ...info });
    if (isPublic !== original.isPublic) await moveFile({ id: file._id, bucket: isPublic ? 'public' : 'private' });
  }

  return (
    <RecordSheet
      noun="File"
      action="update"
      original={original}
      onSave={handleSave}
      onSuccess={onSuccess}
      trigger={children}
    >
      {(info, setInfo) => (
        <>
          <TextField
            label="Name"
            placeholder="Untitled File"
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
          <Separator className="hidden xl:flex" />
          <SwitchField
            label="Public"
            description={info.isPublic === original.isPublic ? undefined : info.isPublic ? 'Anyone with the link will be able to open it without signing in.' : 'The current public link will stop working.'}
            checked={info.isPublic}
            onCheckedChange={(isPublic) => setInfo({ ...info, isPublic })}
            isChanged={info.isPublic !== original.isPublic}
          />
          {file.organizationId && (
            <>
              <Separator className="hidden xl:flex" />
              <SwitchField
                label="Clients Visible"
                checked={info.clientVisible}
                onCheckedChange={(clientVisible) => setInfo({ ...info, clientVisible })}
                isChanged={info.clientVisible !== original.clientVisible}
                className="hidden xl:flex"
              />
              <SwitchField
                label="Clients Starred"
                checked={info.clientStarred}
                onCheckedChange={(clientStarred) => setInfo({ ...info, clientStarred })}
                isChanged={info.clientStarred !== original.clientStarred}
                className="hidden xl:flex"
              />
            </>
          )}
        </>
      )}
    </RecordSheet>
  );
}
