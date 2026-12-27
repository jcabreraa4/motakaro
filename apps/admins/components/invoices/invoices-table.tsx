import { useRouter } from 'next/navigation';

import { format } from 'date-fns';
import { ReceiptTextIcon, StarIcon } from 'lucide-react';

import type { Invoice } from '@workspace/backend/schema';
import { CornerIcon } from '@workspace/ui/components/custom/corner-icon';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@workspace/ui/components/table';

import { InvoicesMenu } from '@/components/invoices/invoices-menu';
import { useOrganizations } from '@/hooks/use-organizations';
import { formatCurrency } from '@/utils/format-currency';

function InvoicesRow({ invoice }: { invoice: Invoice }) {
  const router = useRouter();
  const { organizations } = useOrganizations();

  const organization = organizations?.find((organization) => organization._id === invoice.organizationId);

  function openInternally() {
    router.push(`/motakaro/invoices/${invoice._id}`);
  }

  return (
    <TableRow className="h-14 cursor-pointer">
      <TableCell
        onClick={openInternally}
        className="w-12.5 px-4"
      >
        <div className="relative w-fit">
          <ReceiptTextIcon />
          {invoice.starred && (
            <CornerIcon
              icon={StarIcon}
              label="Starred"
            />
          )}
        </div>
      </TableCell>
      <TableCell
        onClick={openInternally}
        className="font-medium"
      >
        <div className="w-35 max-w-120 truncate md:w-fit">{invoice.name}</div>
      </TableCell>
      <TableCell
        onClick={openInternally}
        className="text-muted-foreground"
      >
        {organization?.name}
      </TableCell>
      <TableCell onClick={openInternally}>{formatCurrency(invoice.amount)}</TableCell>
      <TableCell
        onClick={openInternally}
        className="hidden text-muted-foreground lg:table-cell"
      >
        {format(new Date(invoice._creationTime), 'MMM dd, yyyy')}
      </TableCell>
      <TableCell
        onClick={openInternally}
        className="hidden text-muted-foreground md:table-cell"
      >
        {format(new Date(invoice.updated), 'MMM dd, yyyy')}
      </TableCell>
      <TableCell className="text-right">
        <InvoicesMenu invoice={invoice} />
      </TableCell>
    </TableRow>
  );
}

export function InvoicesTable({ invoices }: { invoices: Invoice[] }) {
  const starredInvoices = invoices.filter((invoice) => invoice.starred);
  const nonStarredInvoices = invoices.filter((invoice) => !invoice.starred);

  return (
    <section className="h-0 flex-1 overflow-y-auto">
      <Table>
        <TableHeader>
          <TableRow className="border-none hover:bg-transparent">
            <TableHead>Name</TableHead>
            <TableHead>&nbsp;</TableHead>
            <TableHead>Organization</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead className="hidden lg:table-cell">Created</TableHead>
            <TableHead className="hidden md:table-cell">Updated</TableHead>
            <TableHead className="text-right">Actions</TableHead>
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
