'use client';

import { Building2Icon, SearchIcon, XIcon } from 'lucide-react';

import { InsetSection } from '@workspace/layout/components/inset-section';
import { EmptySection } from '@workspace/ui/components/custom/empty-section';
import { GenericLoader } from '@workspace/ui/components/custom/generic-loader';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@workspace/ui/components/input-group';
import { Kbd, KbdGroup } from '@workspace/ui/components/kbd';

import { OrganizationsTable } from '@/components/organizations/organizations-table';
import { useOrganizations } from '@/hooks/use-organizations';
import { useParams } from '@/hooks/use-params';

export default function Page() {
  const [searchFilter, setSearchFilter] = useParams('search');

  const { organizations } = useOrganizations();

  const filtered = organizations?.filter((organization) => searchFilter === '' || organization.name.toLowerCase().includes(searchFilter.toLowerCase()) || organization.slug.toLowerCase().includes(searchFilter.toLowerCase()));

  return (
    <InsetSection className="flex flex-col gap-3 md:gap-5">
      <InputGroup>
        <InputGroupInput
          disabled={!organizations || organizations.length === 0}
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
      {!organizations ? (
        <GenericLoader />
      ) : organizations.length === 0 ? (
        <EmptySection
          icon={Building2Icon}
          title="No Organizations Available"
          description="There are currently no organizations available."
        />
      ) : filtered?.length === 0 ? (
        <EmptySection
          icon={Building2Icon}
          title="No Organizations Found"
          description="No organizations match your search criteria."
        />
      ) : (
        <OrganizationsTable organizations={filtered || []} />
      )}
    </InsetSection>
  );
}
