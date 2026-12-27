import { useMutation } from 'convex/react';
import { ExternalLinkIcon, PenIcon, StarIcon, StarOffIcon } from 'lucide-react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Invoice } from '@workspace/backend/schema';
import { showError } from '@workspace/sentry/utils/show-error';
import { ActionsMenu } from '@workspace/ui/components/custom/actions-menu';
import { DropdownMenuItem } from '@workspace/ui/components/dropdown-menu';

import { InvoicesUpdate } from '@/components/invoices/invoices-update';

export function InvoicesMenu({ invoice }: { invoice: Invoice }) {
  const updateInvoice = useMutation(api.invoices.update);

  function openExternally() {
    window.open(`/motakaro/invoices/${invoice._id}`, '_blank');
  }

  function handleUpdate() {
    updateInvoice({ id: invoice._id, starred: !invoice.starred })
      .then(() => toast.success(invoice.starred ? 'Invoice unstarred successfully.' : 'Invoice starred successfully.'))
      .catch(showError);
  }

  return (
    <ActionsMenu>
      <InvoicesUpdate invoice={invoice}>
        <DropdownMenuItem
          className="cursor-pointer"
          onSelect={(e) => e.preventDefault()}
        >
          <PenIcon />
          Update Invoice
        </DropdownMenuItem>
      </InvoicesUpdate>
      <DropdownMenuItem
        className="cursor-pointer"
        onSelect={(e) => {
          e.preventDefault();
          handleUpdate();
        }}
      >
        {invoice.starred ? <StarOffIcon /> : <StarIcon />}
        {invoice.starred ? 'Unmark as Favorite' : 'Mark as Favorite'}
      </DropdownMenuItem>
      <DropdownMenuItem
        onClick={openExternally}
        className="cursor-pointer"
      >
        <ExternalLinkIcon />
        Open in a new Tab
      </DropdownMenuItem>
    </ActionsMenu>
  );
}
