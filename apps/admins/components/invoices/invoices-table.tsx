import { useRouter } from 'next/navigation';

import { ReceiptTextIcon } from 'lucide-react';

import type { Invoice } from '@workspace/backend/schema';
import { DataTable, type TablePages } from '@workspace/ui/components/custom/data-table';
import { createColumns } from '@workspace/ui/lib/table-columns';

import { InvoicesMenu } from '@/components/invoices/invoices-menu';
import { useOrganizations } from '@/hooks/use-organizations';
import { formatCurrency } from '@/utils/format-currency';

interface InvoiceRow extends Invoice {
  organization?: string;
}

const columns = createColumns<InvoiceRow>(({ accessor, name, created, updated, actions }) => [
  name({
    isStarred: (invoice) => invoice.starred,
    getName: (invoice) => invoice.name || 'Untitled Invoice',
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

export function InvoicesTable({ invoices, pages }: { invoices: Invoice[]; pages: TablePages }) {
  const { push } = useRouter();
  const { getName } = useOrganizations();

  return (
    <DataTable
      columns={columns}
      records={invoices.map((invoice) => ({ ...invoice, organization: getName(invoice.organizationId) }))}
      pages={pages}
      onOpen={({ _id }) => push(`/motakaro/invoices/${_id}`)}
    />
  );
}
