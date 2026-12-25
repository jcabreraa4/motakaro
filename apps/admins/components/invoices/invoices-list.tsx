import { FastLink } from '@fast-link/next';
import { useQuery } from 'convex/react';
import { format } from 'date-fns';
import { ReceiptTextIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Organization } from '@workspace/backend/schema';
import { Avatar, AvatarFallback } from '@workspace/ui/components/avatar';

import { formatCurrency } from '@/utils/format-currency';

export function InvoicesList({ organization }: { organization: Organization }) {
  const allInvoices = useQuery(api.invoices.list, {});
  const invoices = allInvoices?.filter((invoice) => invoice.organizationId === organization._id);

  return (
    <section className="flex flex-col gap-2">
      <h2 className="pl-2 font-medium select-none">Invoices</h2>
      {invoices?.length === 0 && <p className="px-2 text-sm text-muted-foreground">There are no invoices yet.</p>}
      {invoices?.map((invoice) => (
        <FastLink
          key={invoice._id}
          href={`/motakaro/invoices/${invoice._id}`}
          className="flex items-center gap-3 rounded-md p-2 text-sm hover:bg-muted"
        >
          <Avatar>
            <AvatarFallback>
              <ReceiptTextIcon className="size-4" />
            </AvatarFallback>
          </Avatar>
          <div className="grid min-w-0 flex-1">
            <span className="truncate font-medium">{invoice.name}</span>
            <span className="truncate text-muted-foreground">{format(new Date(invoice._creationTime), 'MMM dd, yyyy')}</span>
          </div>
          <span className="font-medium">{formatCurrency(invoice.amount)}</span>
        </FastLink>
      ))}
    </section>
  );
}
