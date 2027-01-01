import { FastLink } from '@fast-link/next';
import { useQuery } from 'convex/react';
import { format, parseISO } from 'date-fns';
import { PlusIcon, WalletIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Organization } from '@workspace/backend/schema';
import { Avatar, AvatarFallback } from '@workspace/ui/components/avatar';
import { Button } from '@workspace/ui/components/button';
import { EmptyText } from '@workspace/ui/components/custom/empty-text';
import { ListItem } from '@workspace/ui/components/custom/list-item';
import { TitledSection } from '@workspace/ui/components/custom/titled-section';
import { ItemGroup, ItemMedia } from '@workspace/ui/components/item';

import { InvoicesCreate } from '@/components/invoices/invoices-create';
import { formatCurrency } from '@/utils/format-currency';

export function InvoicesList({ organization }: { organization: Organization }) {
  const invoices = useQuery(api.invoices.list, { organizationId: organization._id });

  return (
    <TitledSection
      title="Invoices"
      action={
        <InvoicesCreate organization={organization}>
          <Button
            variant="ghost"
            size="sm"
          >
            <PlusIcon />
            Create Invoice
          </Button>
        </InvoicesCreate>
      }
    >
      {invoices?.length === 0 && <EmptyText noun="invoices" />}
      <ItemGroup>
        {invoices?.map((invoice) => (
          <ListItem
            key={invoice._id}
            media={
              <ItemMedia>
                <Avatar size="lg">
                  <AvatarFallback>
                    <WalletIcon className="size-4" />
                  </AvatarFallback>
                </Avatar>
              </ItemMedia>
            }
            title={invoice.name || 'Untitled Invoice'}
            description={format(parseISO(invoice.date), 'MMM dd, yyyy')}
            actions={<span className="font-medium">{formatCurrency(invoice.amount, invoice.currency)}</span>}
            trigger={<FastLink href={`/motakaro/invoices/${invoice._id}`} />}
          />
        ))}
      </ItemGroup>
    </TitledSection>
  );
}
