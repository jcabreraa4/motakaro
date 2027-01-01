import { useRouter } from 'next/navigation';

import { useMutation } from 'convex/react';
import { format, parseISO } from 'date-fns';
import { WalletIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Invoice } from '@workspace/backend/schema';
import { SelectionRemove } from '@workspace/layout/components/selection-remove';
import { DataTable, type TablePages } from '@workspace/ui/components/custom/data-table';
import { createColumns } from '@workspace/ui/lib/table-columns';

import { InvoicesMenu } from '@/components/invoices/invoices-menu';
import { InvoicesStatus } from '@/components/invoices/invoices-status';
import { useOrganizations } from '@/hooks/use-organizations';
import { formatCurrency } from '@/utils/format-currency';

interface InvoiceRow extends Invoice {
  organization?: string;
}

const columns = createColumns<InvoiceRow>(({ accessor, name, created, updated, actions }) => [
  name({
    isStarred: (invoice) => invoice.starred,
    getName: (invoice) => invoice.name || 'Untitled Invoice',
    renderIcon: () => <WalletIcon />
  }),
  accessor('organization', {
    header: 'Organization',
    meta: { className: 'hidden @2xl:table-cell' },
    cell: ({ getValue }) => <span className="block max-w-35 truncate text-muted-foreground">{getValue()}</span>
  }),
  accessor('amount', {
    header: 'Amount',
    meta: { className: 'hidden @lg:table-cell' },
    cell: ({ row, getValue }) => formatCurrency(getValue(), row.original.currency)
  }),
  accessor('status', {
    header: 'Status',
    cell: ({ getValue }) => <InvoicesStatus status={getValue()} />
  }),
  accessor('date', {
    header: 'Date',
    meta: { className: 'hidden @3xl:table-cell' },
    cell: ({ getValue }) => <span className="text-muted-foreground">{format(parseISO(getValue()), 'MMM dd, yyyy')}</span>
  }),
  created(),
  updated(),
  actions((invoice) => <InvoicesMenu invoice={invoice} />)
]);

export function InvoicesTable({ invoices, pages }: { invoices: Invoice[]; pages: TablePages }) {
  const { push } = useRouter();
  const { getName } = useOrganizations();
  const removeInvoice = useMutation(api.invoices.remove);

  return (
    <DataTable
      columns={columns}
      records={invoices.map((invoice) => ({ ...invoice, organization: getName(invoice.organizationId) }))}
      pages={pages}
      onOpen={({ _id }) => push(`/motakaro/invoices/${_id}`)}
      renderSelection={(invoices) => (
        <SelectionRemove
          records={invoices}
          onRemove={removeInvoice}
        />
      )}
    />
  );
}
