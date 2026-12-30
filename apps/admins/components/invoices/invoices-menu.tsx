import { useMutation } from 'convex/react';
import { PenIcon, TrashIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Invoice } from '@workspace/backend/schema';
import { ActionsStar } from '@workspace/layout/components/actions-star';
import { ActionsItem } from '@workspace/ui/components/custom/actions-item';
import { ActionsMenu } from '@workspace/ui/components/custom/actions-menu';
import { ActionsOpen } from '@workspace/ui/components/custom/actions-open';
import { DropdownMenuSeparator } from '@workspace/ui/components/dropdown-menu';

import { InvoicesRemove } from '@/components/invoices/invoices-remove';
import { InvoicesUpdate } from '@/components/invoices/invoices-update';

export function InvoicesMenu({ invoice }: { invoice: Invoice }) {
  const updateInvoice = useMutation(api.invoices.update);

  return (
    <ActionsMenu>
      <InvoicesUpdate invoice={invoice}>
        <ActionsItem
          icon={PenIcon}
          label="Update Invoice"
          isKeptOpen
        />
      </InvoicesUpdate>
      <ActionsStar
        noun="Invoice"
        isStarred={invoice.starred}
        onUpdate={(starred) => updateInvoice({ id: invoice._id, starred })}
      />
      <ActionsOpen path={`/motakaro/invoices/${invoice._id}`} />
      {!invoice.clerkId && (
        <>
          <DropdownMenuSeparator />
          <InvoicesRemove id={invoice._id}>
            <ActionsItem
              icon={TrashIcon}
              label="Delete Invoice"
              isKeptOpen
            />
          </InvoicesRemove>
        </>
      )}
    </ActionsMenu>
  );
}
