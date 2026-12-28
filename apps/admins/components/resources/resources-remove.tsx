import { useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { RemoveDialog } from '@workspace/layout/components/remove-dialog';

interface ResourcesRemoveProps {
  id: Id<'resources'>;
  onSuccess?: () => void;
  children: React.ReactNode;
}

export function ResourcesRemove({ id, onSuccess, children }: ResourcesRemoveProps) {
  const removeResource = useMutation(api.resources.remove);

  return (
    <RemoveDialog
      noun="Resource"
      onRemove={() => removeResource({ id })}
      onSuccess={onSuccess}
    >
      {children}
    </RemoveDialog>
  );
}
