import { useQuery } from 'convex/react';
import { format, parseISO } from 'date-fns';
import { ReceiptTextIcon } from 'lucide-react';

import { AgentsLoader, AgentsRecord } from '@workspace/agents/components/agents-record';
import { api } from '@workspace/backend/_generated/api';

import { InvoicesMenu } from '@/components/invoices/invoices-menu';
import { useOpenRecord } from '@/hooks/use-open-record';
import { formatCurrency } from '@/utils/format-currency';

export function InvoicesRecord({ id }: { id: string }) {
  const invoice = useQuery(api.invoices.get, { id });
  const openRecord = useOpenRecord();

  return (
    <AgentsLoader record={invoice}>
      {(invoice) => (
        <AgentsRecord
          icon={ReceiptTextIcon}
          title={invoice.name || 'Untitled Invoice'}
          description={`${formatCurrency(invoice.amount, invoice.currency)} · ${format(parseISO(invoice.date), 'MMM dd, yyyy')}`}
          isStarred={invoice.starred}
          actions={<InvoicesMenu invoice={invoice} />}
          onOpen={() => openRecord('invoices', { _id: invoice._id })}
        />
      )}
    </AgentsLoader>
  );
}
