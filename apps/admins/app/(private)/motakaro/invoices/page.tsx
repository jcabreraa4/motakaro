'use client';

import { useAuth } from '@clerk/nextjs';
import { useQuery } from 'convex/react';
import { WalletIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { matchesWords, toWords } from '@workspace/backend/words';
import { ListSection } from '@workspace/layout/components/list-section';

import { InvoicesTable } from '@/components/invoices/invoices-table';
import { useParams } from '@/hooks/use-params';

export default function Page() {
  const { isLoaded } = useAuth();

  const [searchFilter, setSearchFilter] = useParams('search');

  const invoices = useQuery(api.invoices.list, isLoaded ? {} : 'skip');

  const filtered = invoices?.filter((invoice) => matchesWords(toWords(invoice.name, invoice._id), searchFilter));

  return (
    <ListSection
      icon={WalletIcon}
      title="Invoices"
      records={filtered}
      search={searchFilter}
      onSearch={setSearchFilter}
    >
      {(invoices) => <InvoicesTable invoices={invoices} />}
    </ListSection>
  );
}
