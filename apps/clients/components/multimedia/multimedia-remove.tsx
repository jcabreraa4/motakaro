import { useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { RemoveDialog } from '@workspace/layout/components/remove-dialog';

interface MultimediaRemoveProps {
  id: Id<'multimedia'>;
  onSuccess?: () => void;
  children: React.ReactNode;
}

export function MultimediaRemove({ id, onSuccess, children }: MultimediaRemoveProps) {
  const removeFile = useMutation(api.multimedia.clientRemove);

  return (
    <RemoveDialog
      noun="File"
      description="Documents that use it will keep it."
      onRemove={() => removeFile({ id })}
      onSuccess={onSuccess}
    >
      {children}
    </RemoveDialog>
  );
}
