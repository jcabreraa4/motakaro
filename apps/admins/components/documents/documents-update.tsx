import { useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Document } from '@workspace/backend/schema';
import { RecordSheet } from '@workspace/layout/components/record-sheet';
import { SwitchField } from '@workspace/ui/components/custom/switch-field';
import { TextField } from '@workspace/ui/components/custom/text-field';
import { Separator } from '@workspace/ui/components/separator';

interface DocumentsUpdateProps {
  document: Document;
  onSuccess?: () => void;
  children: React.ReactNode;
}

export function DocumentsUpdate({ document, onSuccess, children }: DocumentsUpdateProps) {
  const updateDocument = useMutation(api.documents.update);

  const original = { name: document.name, note: document.note, starred: document.starred, clientVisible: document.clientVisible, clientStarred: document.clientStarred };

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
          {document.organizationId && (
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
