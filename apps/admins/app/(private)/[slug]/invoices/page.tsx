'use client';

import { useAuth } from '@clerk/nextjs';
import { useQuery } from 'convex/react';
import { SearchIcon, WalletIcon, XIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { InsetSection } from '@workspace/layout/components/inset-section';
import { EmptySection } from '@workspace/ui/components/custom/empty-section';
import { GenericLoader } from '@workspace/ui/components/custom/generic-loader';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@workspace/ui/components/input-group';
import { Kbd, KbdGroup } from '@workspace/ui/components/kbd';

import { InvoicesTable } from '@/components/invoices/invoices-table';
import { useLocation } from '@/hooks/use-location';
import { useOrganizations } from '@/hooks/use-organizations';
import { useParams } from '@/hooks/use-params';

export default function Page() {
  const { isLoaded } = useAuth();
  const { isInternal } = useLocation();
  const { organizationId } = useOrganizations();

  const [searchFilter, setSearchFilter] = useParams('search');

  const allInvoices = useQuery(api.invoices.list, isLoaded ? {} : 'skip');

  // Motakaro Shows All Invoices
  const invoices = isInternal ? allInvoices : allInvoices?.filter((invoice) => invoice.organizationId === organizationId);

  const filtered = invoices?.filter((invoice) => searchFilter === '' || invoice.name.toLowerCase().includes(searchFilter.toLowerCase()) || invoice._id.toLowerCase().includes(searchFilter.toLowerCase()));

  return (
    <InsetSection className="flex flex-col gap-3 md:gap-5">
      <InputGroup>
        <InputGroupInput
          disabled={!invoices || invoices.length === 0}
          placeholder="Search..."
          value={searchFilter}
          onChange={(e) => setSearchFilter(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setSearchFilter('');
            }
          }}
        />
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
        {searchFilter && (
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              className="hover:bg-transparent"
              onClick={() => setSearchFilter('')}
            >
              <KbdGroup>
                <Kbd>
                  <XIcon />
                  ESC
                </Kbd>
              </KbdGroup>
            </InputGroupButton>
          </InputGroupAddon>
        )}
      </InputGroup>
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
