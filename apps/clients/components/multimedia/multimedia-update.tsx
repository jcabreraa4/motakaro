import { useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { ClientMediaFile } from '@workspace/backend/schema';
import { RecordSheet } from '@workspace/layout/components/record-sheet';
import { MultimediaLink } from '@workspace/multimedia/components/multimedia-link';
import { SwitchField } from '@workspace/ui/components/custom/switch-field';
import { TextField } from '@workspace/ui/components/custom/text-field';

interface MultimediaUpdateProps {
  file: ClientMediaFile;
  onSuccess?: () => void;
  children: React.ReactNode;
}

export function MultimediaUpdate({ file, onSuccess, children }: MultimediaUpdateProps) {
  const updateFile = useMutation(api.multimedia.clientUpdate);

  const original = { name: file.name, clientNote: file.clientNote ?? '', clientStarred: file.clientStarred };

  return (
    <RecordSheet
      noun="File"
      action="update"
      original={original}
      onSave={(info) => updateFile({ id: file._id, ...info })}
      onSuccess={onSuccess}
      trigger={children}
    >
      {(info, setInfo) => (
        <>
          <MultimediaLink file={file} />
          <TextField
            label="Name"
            placeholder="Untitled File"
            value={info.name}
            onValueChange={(name) => setInfo({ ...info, name })}
            isChanged={info.name !== original.name}
          />
          <TextField
            label="Note"
            value={info.clientNote}
            onValueChange={(clientNote) => setInfo({ ...info, clientNote })}
            isChanged={info.clientNote !== original.clientNote}
            isMultiline
          />
          <SwitchField
            label="Starred"
            checked={info.clientStarred}
            onCheckedChange={(clientStarred) => setInfo({ ...info, clientStarred })}
            isChanged={info.clientStarred !== original.clientStarred}
            className="hidden xl:flex"
          />
        </>
      )}
    </RecordSheet>
  );
}
