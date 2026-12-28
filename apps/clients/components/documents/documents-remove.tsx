import { useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { RemoveDialog } from '@workspace/layout/components/remove-dialog';

interface DocumentsRemoveProps {
  id: Id<'documents'>;
  onSuccess?: () => void;
  children: React.ReactNode;
}

export function DocumentsRemove({ id, onSuccess, children }: DocumentsRemoveProps) {
  const removeDocument = useMutation(api.documents.clientRemove);

  return (
    <RemoveDialog
      noun="Document"
      onRemove={() => removeDocument({ id })}
      onSuccess={onSuccess}
    >
      {children}
    </RemoveDialog>
  );
}
