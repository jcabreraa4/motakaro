import { useRouter } from 'next/navigation';

import { ReceiptTextIcon } from 'lucide-react';

import type { Invoice } from '@workspace/backend/schema';
import { DataTable } from '@workspace/ui/components/custom/data-table';
import { starredFirst } from '@workspace/ui/lib/starred-first';
import { createColumns } from '@workspace/ui/lib/table-columns';

import { InvoicesMenu } from '@/components/invoices/invoices-menu';
import { useOrganizations } from '@/hooks/use-organizations';
import { formatCurrency } from '@/utils/format-currency';

interface InvoiceRow extends Invoice {
  organization?: string;
}

const isStarred = (invoice: Invoice) => invoice.starred;

const columns = createColumns<InvoiceRow>(({ accessor, name, created, updated, actions }) => [
  name({
    isStarred,
    getName: (invoice) => invoice.name,
    renderIcon: () => <ReceiptTextIcon />
  }),
  accessor('organization', {
    header: 'Organization',
    cell: ({ getValue }) => <span className="text-muted-foreground">{getValue()}</span>
  }),
  accessor('amount', {
    header: 'Amount',
    cell: ({ getValue }) => formatCurrency(getValue())
  }),
  created(),
  updated(),
  actions((invoice) => <InvoicesMenu invoice={invoice} />)
]);

export function InvoicesTable({ invoices }: { invoices: Invoice[] }) {
  const { push } = useRouter();
  const { getName } = useOrganizations();

  const rows = invoices.map((invoice) => ({ ...invoice, organization: getName(invoice.organizationId) }));

  return (
    <DataTable
      columns={columns}
      records={starredFirst(rows, isStarred)}
      onOpen={({ _id }) => push(`/motakaro/invoices/${_id}`)}
    />
  );
}
