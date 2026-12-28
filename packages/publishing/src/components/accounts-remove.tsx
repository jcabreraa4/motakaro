import { useAction } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { RemoveDialog } from '@workspace/layout/components/remove-dialog';

export function AccountsRemove({ id, children }: { id: Id<'accounts'>; children: React.ReactNode }) {
  const removeAccount = useAction(api.accounts.remove);

  return (
    <RemoveDialog
      noun="Account"
      action="Remove"
      description="Its scheduled posts will not be published."
      onRemove={() => removeAccount({ id })}
    >
      {children}
    </RemoveDialog>
  );
}
