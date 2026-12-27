'use client';

import { useAuth } from '@clerk/nextjs';
import { useQuery } from 'convex/react';
import { WalletIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { InsetSection } from '@workspace/layout/components/inset-section';
import { EmptySection } from '@workspace/ui/components/custom/empty-section';
import { GenericLoader } from '@workspace/ui/components/custom/generic-loader';
import { SearchInput } from '@workspace/ui/components/custom/search-input';

import { InvoicesTable } from '@/components/invoices/invoices-table';
import { useParams } from '@/hooks/use-params';

export default function Page() {
  const { isLoaded } = useAuth();

  const [searchFilter, setSearchFilter] = useParams('search');

  const invoices = useQuery(api.invoices.list, isLoaded ? {} : 'skip');

  const filtered = invoices?.filter((invoice) => searchFilter === '' || invoice.name.toLowerCase().includes(searchFilter.toLowerCase()) || invoice._id.toLowerCase().includes(searchFilter.toLowerCase()));

  return (
    <InsetSection className="flex flex-col gap-3 md:gap-4">
      <section className="flex flex-col gap-3 lg:flex-row lg:gap-4">
        <SearchInput
          disabled={!invoices || invoices.length === 0}
          value={searchFilter}
          onValueChange={setSearchFilter}
        />
      </section>
      {!invoices ? (
        <GenericLoader />
      ) : invoices.length === 0 ? (
        <EmptySection
          icon={WalletIcon}
          title="No Invoices Available"
          description="There are currently no invoices available."
        />
      ) : filtered?.length === 0 ? (
        <EmptySection
          icon={WalletIcon}
          title="No Invoices Found"
          description="No invoices match your search criteria."
        />
      ) : (
        <InvoicesTable invoices={filtered || []} />
      )}
    </InsetSection>
  );
}
