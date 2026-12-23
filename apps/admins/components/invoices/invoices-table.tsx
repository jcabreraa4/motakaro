import { format } from 'date-fns';
import { ReceiptTextIcon, StarIcon } from 'lucide-react';
import { toast } from 'sonner';

import type { Invoice } from '@workspace/backend/schema';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@workspace/ui/components/table';

import { useLocation } from '@/hooks/use-location';
import { useOrganizations } from '@/hooks/use-organizations';

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

function InvoicesRow({ invoice }: { invoice: Invoice }) {
  const { isInternal } = useLocation();
  const { organizations } = useOrganizations();

  const organization = organizations?.find((organization) => organization._id === invoice.organizationId);

  function openLink() {
    if (invoice.link) window.open(invoice.link, '_blank');
    else toast.error('No link attached to this invoice.');
  }

  return (
    <TableRow
      onClick={openLink}
      className="h-12 cursor-pointer"
    >
      <TableCell className="w-12.5 p-4">{invoice.starred ? <StarIcon className="text-yellow-500" /> : <ReceiptTextIcon />}</TableCell>
      <TableCell className="font-medium">
        <div className="w-35 max-w-120 truncate md:w-fit">{invoice.name}</div>
      </TableCell>
      {isInternal && <TableCell className="text-muted-foreground">{organization?.name}</TableCell>}
      <TableCell>{currency.format(invoice.amount)}</TableCell>
      <TableCell className="hidden text-muted-foreground lg:table-cell">{format(new Date(invoice._creationTime), 'MMM dd, yyyy')}</TableCell>
      <TableCell className="hidden text-muted-foreground md:table-cell">{format(new Date(invoice.updated), 'MMM dd, yyyy')}</TableCell>
    </TableRow>
  );
}

export function InvoicesTable({ invoices }: { invoices: Invoice[] }) {
  const { isInternal } = useLocation();

  const starredInvoices = invoices.filter((invoice) => invoice.starred);
  const nonStarredInvoices = invoices.filter((invoice) => !invoice.starred);

  return (
    <section className="h-0 flex-1 overflow-y-auto">
      <Table>
        <TableHeader>
          <TableRow className="border-none hover:bg-transparent">
            <TableHead>Name</TableHead>
            <TableHead>&nbsp;</TableHead>
            {isInternal && <TableHead>Organization</TableHead>}
            <TableHead>Amount</TableHead>
            <TableHead className="hidden lg:table-cell">Created</TableHead>
            <TableHead className="hidden md:table-cell">Updated</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {[...starredInvoices, ...nonStarredInvoices].map((invoice) => (
            <InvoicesRow
              key={invoice._id}
              invoice={invoice}
            />
          ))}
        </TableBody>
      </Table>
    </section>
  );
}
