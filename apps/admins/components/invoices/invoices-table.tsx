import { useRouter } from 'next/navigation';

import { useMutation } from 'convex/react';
import { format } from 'date-fns';
import { ExternalLinkIcon, MoreHorizontalIcon, PenIcon, ReceiptTextIcon, StarIcon, StarOffIcon } from 'lucide-react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Invoice } from '@workspace/backend/schema';
import { showError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@workspace/ui/components/dropdown-menu';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@workspace/ui/components/table';

import { InvoicesUpdate } from '@/components/invoices/invoices-update';
import { useOrganizations } from '@/hooks/use-organizations';
import { formatCurrency } from '@/utils/format-currency';

function InvoicesRow({ invoice }: { invoice: Invoice }) {
  const router = useRouter();
  const { organizations } = useOrganizations();
  const updateInvoice = useMutation(api.invoices.update);

  const organization = organizations?.find((organization) => organization._id === invoice.organizationId);

  function openInternally() {
    router.push(`/motakaro/invoices/${invoice._id}`);
  }

  function openExternally() {
    window.open(`/motakaro/invoices/${invoice._id}`, '_blank');
  }

  function handleUpdate() {
    updateInvoice({ id: invoice._id, starred: !invoice.starred })
      .then(() => toast.success(invoice.starred ? 'Invoice unstarred successfully.' : 'Invoice starred successfully.'))
      .catch(showError);
  }

  return (
    <TableRow className="h-14 cursor-pointer">
      <TableCell
        onClick={openInternally}
        className="w-12.5 px-4"
      >
        <div className="relative w-fit">
          <ReceiptTextIcon />
          {invoice.starred && <StarIcon className="absolute -right-1.5 -bottom-1.5 size-4.5 fill-yellow-500 text-background" />}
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
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="size-8 cursor-pointer"
            >
              <MoreHorizontalIcon />
              <span className="sr-only">Open menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-fit"
          >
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
          </DropdownMenuContent>
        </DropdownMenu>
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
