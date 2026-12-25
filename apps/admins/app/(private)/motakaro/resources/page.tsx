'use client';

import { useAuth } from '@clerk/nextjs';
import { useQuery } from 'convex/react';
import { ListVideoIcon, PlusIcon, SearchIcon, XIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { InsetSection } from '@workspace/layout/components/inset-section';
import { Button } from '@workspace/ui/components/button';
import { EmptySection } from '@workspace/ui/components/custom/empty-section';
import { FilterSelect } from '@workspace/ui/components/custom/filter-select';
import { GenericLoader } from '@workspace/ui/components/custom/generic-loader';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@workspace/ui/components/input-group';
import { Kbd, KbdGroup } from '@workspace/ui/components/kbd';

import { ResourcesCreate } from '@/components/resources/resources-create';
import { ResourcesTable } from '@/components/resources/resources-table';
import { useParams } from '@/hooks/use-params';

const statuses = [
  { value: 'true', label: 'Published' },
  { value: 'false', label: 'Not Published' }
];

export default function Page() {
  const { isLoaded } = useAuth();

  const [searchFilter, setSearchFilter] = useParams('search');
  const [statusFilter, setStatusFilter] = useParams('published');

  const resources = useQuery(api.resources.list, isLoaded ? {} : 'skip');

  const filtered = resources?.filter((resource) => {
    const matchesSearch = searchFilter === '' || resource.name.toLowerCase().includes(searchFilter.toLowerCase()) || resource._id.toLowerCase().includes(searchFilter.toLowerCase()) || resource.link.toLowerCase().includes(searchFilter.toLowerCase());
    const matchesStatus = statusFilter === '' || resource.published === (statusFilter === 'true');
    return matchesSearch && matchesStatus;
  });

  return (
    <InsetSection className="flex flex-col gap-3 md:gap-4">
      <section className="flex flex-col gap-3 lg:flex-row lg:gap-4">
        <FilterSelect
          options={statuses}
          value={statusFilter}
          onValueChange={setStatusFilter}
          disabled={!resources || resources.length === 0}
        />
        <InputGroup className="flex-1">
          <InputGroupInput
            disabled={!resources || resources.length === 0}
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
        <ResourcesCreate>
          <Button
            variant="outline"
            className="min-w-50"
          >
            <PlusIcon />
            Create Resource
          </Button>
        </ResourcesCreate>
      </section>
      {!resources ? (
        <GenericLoader />
      ) : resources.length === 0 ? (
        <EmptySection
          icon={ListVideoIcon}
          title="No Resources Available"
          description="There are currently no resources available."
        >
          <ResourcesCreate>
            <Button className="min-w-50">
              <PlusIcon />
              Create Resource
            </Button>
          </ResourcesCreate>
        </EmptySection>
      ) : filtered?.length === 0 ? (
        <EmptySection
          icon={ListVideoIcon}
          title="No Resources Found"
          description="No resources match your search criteria."
        />
      ) : (
        <ResourcesTable resources={filtered || []} />
      )}
    </InsetSection>
  );
}
