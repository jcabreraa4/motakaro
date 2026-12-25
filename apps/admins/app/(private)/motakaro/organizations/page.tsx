'use client';

import { Building2Icon, PlusIcon, SearchIcon, XIcon } from 'lucide-react';

import { InsetSection } from '@workspace/layout/components/inset-section';
import { Button } from '@workspace/ui/components/button';
import { EmptySection } from '@workspace/ui/components/custom/empty-section';
import { FilterSelect } from '@workspace/ui/components/custom/filter-select';
import { GenericLoader } from '@workspace/ui/components/custom/generic-loader';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@workspace/ui/components/input-group';
import { Kbd, KbdGroup } from '@workspace/ui/components/kbd';

import { OrganizationsCreate } from '@/components/organizations/organizations-create';
import { OrganizationsTable } from '@/components/organizations/organizations-table';
import { useOrganizations } from '@/hooks/use-organizations';
import { useParams } from '@/hooks/use-params';

const statuses = [
  { value: 'active', label: 'Actives' },
  { value: 'inactive', label: 'Inactives' }
];

export default function Page() {
  const [searchFilter, setSearchFilter] = useParams('search');
  const [statusFilter, setStatusFilter] = useParams('status');

  const { organizations } = useOrganizations();

  const filtered = organizations?.filter((organization) => {
    const matchesSearch = searchFilter === '' || organization.name.toLowerCase().includes(searchFilter.toLowerCase()) || organization.slug.toLowerCase().includes(searchFilter.toLowerCase()) || organization._id.toLowerCase().includes(searchFilter.toLowerCase()) || organization.clerkId.toLowerCase().includes(searchFilter.toLowerCase());
    const matchesStatus = statusFilter === '' || (organization.plan === 'inactive') === (statusFilter === 'inactive');
    return matchesSearch && matchesStatus;
  });

  return (
    <InsetSection className="flex flex-col gap-3 md:gap-5">
      <section className="flex flex-col gap-3 lg:flex-row lg:gap-5">
        <FilterSelect
          options={statuses}
          value={statusFilter}
          onValueChange={setStatusFilter}
          disabled={!organizations || organizations.length === 0}
        />
        <InputGroup className="flex-1">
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
        <OrganizationsCreate>
          <Button
            variant="outline"
            className="min-w-50"
          >
            <PlusIcon />
            Create Organization
          </Button>
        </OrganizationsCreate>
      </section>
      {!organizations ? (
        <GenericLoader />
      ) : organizations.length === 0 ? (
        <EmptySection
          icon={Building2Icon}
          title="No Organizations Available"
          description="There are currently no organizations available."
        >
          <OrganizationsCreate>
            <Button className="min-w-50">
              <PlusIcon />
              Create Organization
            </Button>
          </OrganizationsCreate>
        </EmptySection>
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
