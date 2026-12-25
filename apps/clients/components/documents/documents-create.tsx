import { cloneElement } from 'react';

import { useMutation } from 'convex/react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { showError } from '@workspace/sentry/utils/show-error';

interface DocumentsCreateProps {
  onSuccess?: (id: Id<'documents'>) => void;
  children: React.ReactNode;
}

export function DocumentsCreate({ onSuccess, children }: DocumentsCreateProps) {
  const createDocument = useMutation(api.documents.clientCreate);

  function handleCreate() {
    createDocument()
      .then((id) => {
        toast.success('Document created successfully.');
        onSuccess?.(id);
      })
      .catch(showError);
  }

  return cloneElement(children as React.ReactElement<{ onClick: () => void }>, {
    onClick: handleCreate
  });
}
