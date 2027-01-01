import { useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Document } from '@workspace/backend/schema';
import { MainFields } from '@workspace/layout/components/main-fields';
import { RecordSheet } from '@workspace/layout/components/record-sheet';

import { ClientsFields } from '@/components/clients/clients-fields';

interface DocumentsUpdateProps {
  document: Document;
  onSuccess?: () => void;
  children: React.ReactNode;
}

export function DocumentsUpdate({ document, onSuccess, children }: DocumentsUpdateProps) {
  const updateDocument = useMutation(api.documents.update);

  const original = { name: document.name, note: document.note, starred: document.starred, clientVisible: document.clientVisible, clientNote: document.clientNote ?? '', clientStarred: document.clientStarred };

  return (
    <RecordSheet
      noun="Document"
      action="update"
      original={original}
      onSave={(info) => updateDocument({ id: document._id, ...info })}
      onSuccess={onSuccess}
      trigger={children}
      clientFields={
        !!document.organizationId &&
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
          noun="Document"
          info={info}
          setInfo={setInfo}
          original={original}
        />
      )}
    </RecordSheet>
  );
}
