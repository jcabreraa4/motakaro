'use client';

import { useAuth } from '@clerk/nextjs';
import { WalletIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { ListSection } from '@workspace/layout/components/list-section';
import { usePages } from '@workspace/layout/hooks/use-pages';
import { useParams } from '@workspace/layout/hooks/use-params';

import { InvoicesTable } from '@/components/invoices/invoices-table';

export default function Page() {
  const { isLoaded } = useAuth();

  const [searchFilter, setSearchFilter] = useParams('search');

  const { records: invoices, pages } = usePages(api.invoices.browse, isLoaded ? { search: searchFilter.trim() } : 'skip');

  return (
    <ListSection
      icon={WalletIcon}
      title="Invoices"
      records={invoices}
      search={searchFilter}
      onSearch={setSearchFilter}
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
