import { FastLink } from '@fast-link/next';
import { useQuery } from 'convex/react';
import { format } from 'date-fns';
import { ReceiptTextIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Organization } from '@workspace/backend/schema';
import { Avatar, AvatarFallback } from '@workspace/ui/components/avatar';
import { ListItem } from '@workspace/ui/components/custom/list-item';
import { TitledSection } from '@workspace/ui/components/custom/titled-section';
import { ItemGroup, ItemMedia } from '@workspace/ui/components/item';

import { formatCurrency } from '@/utils/format-currency';

export function InvoicesList({ organization }: { organization: Organization }) {
  const allInvoices = useQuery(api.invoices.list, {});
  const invoices = allInvoices?.filter((invoice) => invoice.organizationId === organization._id);

  return (
    <TitledSection title="Invoices">
      {invoices?.length === 0 && <p className="text-sm text-muted-foreground">There are no invoices yet.</p>}
      <ItemGroup>
        {invoices?.map((invoice) => (
          <ListItem
            key={invoice._id}
            media={
              <ItemMedia>
                <Avatar size="lg">
                  <AvatarFallback>
                    <ReceiptTextIcon className="size-4" />
                  </AvatarFallback>
                </Avatar>
              </ItemMedia>
            }
            title={invoice.name}
            description={format(new Date(invoice._creationTime), 'MMM dd, yyyy')}
            actions={<span className="font-medium">{formatCurrency(invoice.amount)}</span>}
            trigger={<FastLink href={`/motakaro/invoices/${invoice._id}`} />}
          />
        ))}
      </ItemGroup>
    </TitledSection>
  );
}
