import type { ReactNode } from 'react';

import { RemoveDialog } from '@workspace/layout/components/remove-dialog';

interface AgentsRemoveProps {
  onRemove: () => Promise<unknown>;
  children: ReactNode;
}

export function AgentsRemove({ onRemove, children }: AgentsRemoveProps) {
  return (
    <RemoveDialog
      noun="Thread"
      onRemove={onRemove}
    >
      {children}
    </RemoveDialog>
  );
}
