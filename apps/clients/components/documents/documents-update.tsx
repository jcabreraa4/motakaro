import { useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { ClientDocument } from '@workspace/backend/schema';
import { RecordSheet } from '@workspace/layout/components/record-sheet';
import { NoteField } from '@workspace/tiptap/components/note-field';
import { SwitchField } from '@workspace/ui/components/custom/switch-field';
import { TextField } from '@workspace/ui/components/custom/text-field';

interface DocumentsUpdateProps {
  document: ClientDocument;
  onSuccess?: () => void;
  children: React.ReactNode;
}

export function DocumentsUpdate({ document, onSuccess, children }: DocumentsUpdateProps) {
  const updateDocument = useMutation(api.documents.clientUpdate);

  const original = { name: document.name, clientNote: document.clientNote ?? '', clientStarred: document.clientStarred };

  return (
    <RecordSheet
      noun="Document"
      action="update"
      original={original}
      onSave={(info) => updateDocument({ id: document._id, ...info })}
      onSuccess={onSuccess}
      trigger={children}
    >
      {(info, setInfo) => (
        <>
          <TextField
            label="Name"
            placeholder="Untitled Document"
            value={info.name}
            onValueChange={(name) => setInfo({ ...info, name })}
            isChanged={info.name !== original.name}
          />
          <NoteField
            value={info.clientNote}
            onValueChange={(clientNote) => setInfo({ ...info, clientNote })}
            isChanged={info.clientNote !== original.clientNote}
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
