'use client';

import { PlusIcon, WalletIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { ListSection } from '@workspace/layout/components/list-section';
import { usePages } from '@workspace/layout/hooks/use-pages';
import { useParams } from '@workspace/layout/hooks/use-params';
import { Button } from '@workspace/ui/components/button';

import { InvoicesCreate } from '@/components/invoices/invoices-create';
import { InvoicesTable } from '@/components/invoices/invoices-table';

export default function Page() {
  const [searchFilter, setSearchFilter] = useParams('search');

  const { records: invoices, pages } = usePages(api.invoices.browse, { search: searchFilter.trim() });

  return (
    <ListSection
      icon={WalletIcon}
      title="Invoices"
      records={invoices}
      search={searchFilter}
      onSearch={setSearchFilter}
      renderAction={(variant) => (
        <InvoicesCreate>
          <Button
            variant={variant}
            className="min-w-50"
          >
            <PlusIcon />
            Create Invoice
          </Button>
        </InvoicesCreate>
      )}
    >
      {(invoices) => (
        <InvoicesTable
          invoices={invoices}
          pages={pages}
        />
      )}
    </ListSection>
  );
}
