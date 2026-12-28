import { useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { RemoveDialog } from '@workspace/layout/components/remove-dialog';

interface TasksRemoveProps {
  id: Id<'tasks'>;
  onSuccess?: () => void;
  children: React.ReactNode;
}

export function TasksRemove({ id, onSuccess, children }: TasksRemoveProps) {
  const removeTask = useMutation(api.tasks.remove);

  return (
    <RemoveDialog
      noun="Task"
      onRemove={() => removeTask({ id })}
      onSuccess={onSuccess}
    >
      {children}
    </RemoveDialog>
  );
}
