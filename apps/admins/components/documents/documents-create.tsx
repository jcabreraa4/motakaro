import { cloneElement, useState } from 'react';

import { useMutation } from 'convex/react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { showError } from '@workspace/sentry/utils/show-error';

interface DocumentsCreateProps {
  organizationId?: Id<'organizations'>;
  onSuccess?: (id: Id<'documents'>) => void;
  children: React.ReactElement<{ disabled?: boolean; onClick?: () => void }>;
}

export function DocumentsCreate({ organizationId, onSuccess, children }: DocumentsCreateProps) {
  const createDocument = useMutation(api.documents.create);

  const [loading, setLoading] = useState(false);

  async function handleCreate() {
    setLoading(true);
    await createDocument({ organizationId })
      .then((id) => {
        toast.success('Document created successfully.');
        onSuccess?.(id);
      })
      .catch(showError);
    setLoading(false);
  }

  return cloneElement(children, { disabled: loading, onClick: handleCreate });
}
