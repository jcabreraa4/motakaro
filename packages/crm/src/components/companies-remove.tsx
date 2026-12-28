import { useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { RemoveDialog } from '@workspace/layout/components/remove-dialog';

export function CompaniesRemove({ id, children }: { id: Id<'companies'>; children: React.ReactNode }) {
  const removeCompany = useMutation(api.companies.remove);

  return (
    <RemoveDialog
      noun="Company"
      onRemove={() => removeCompany({ id })}
    >
      {children}
    </RemoveDialog>
  );
}
