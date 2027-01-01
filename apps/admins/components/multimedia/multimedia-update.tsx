import { useAction, useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { MediaFile } from '@workspace/backend/schema';
import { MainFields } from '@workspace/layout/components/main-fields';
import { RecordSheet } from '@workspace/layout/components/record-sheet';
import { SwitchField } from '@workspace/ui/components/custom/switch-field';
import { Separator } from '@workspace/ui/components/separator';

import { ClientsFields } from '@/components/clients/clients-fields';

interface MultimediaUpdateProps {
  file: MediaFile;
  onSuccess?: () => void;
  children: React.ReactNode;
}

export function MultimediaUpdate({ file, onSuccess, children }: MultimediaUpdateProps) {
  const updateFile = useMutation(api.multimedia.update);
  const moveFile = useAction(api.multimedia.move);

  const original = { name: file.name, note: file.note, starred: file.starred, isPublic: file.bucket === 'public', clientVisible: file.clientVisible, clientNote: file.clientNote ?? '', clientStarred: file.clientStarred };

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
      clientFields={
        !!file.organizationId &&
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
        <>
          <MainFields
            noun="File"
            info={info}
            setInfo={setInfo}
            original={original}
          />
          <Separator />
          <SwitchField
            label="Public"
            description={info.isPublic === original.isPublic ? undefined : info.isPublic ? 'Anyone with the link will be able to open it without signing in.' : 'The current public link will stop working.'}
            checked={info.isPublic}
            onCheckedChange={(isPublic) => setInfo({ ...info, isPublic })}
            isChanged={info.isPublic !== original.isPublic}
          />
        </>
      )}
    </RecordSheet>
  );
}
