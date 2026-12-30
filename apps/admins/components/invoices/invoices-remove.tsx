import { useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { RemoveDialog } from '@workspace/layout/components/remove-dialog';

interface InvoicesRemoveProps {
  id: Id<'invoices'>;
  onSuccess?: () => void;
  children: React.ReactNode;
}

export function InvoicesRemove({ id, onSuccess, children }: InvoicesRemoveProps) {
  const removeInvoice = useMutation(api.invoices.remove);

  return (
    <RemoveDialog
      noun="Invoice"
      onRemove={() => removeInvoice({ id })}
      onSuccess={onSuccess}
    >
      {children}
    </RemoveDialog>
  );
}
