'use client';

import { useAuth } from '@clerk/nextjs';
import { NewspaperIcon, PlusIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { ListSection } from '@workspace/layout/components/list-section';
import { usePages } from '@workspace/layout/hooks/use-pages';
import { useParams } from '@workspace/layout/hooks/use-params';
import { Button } from '@workspace/ui/components/button';

import { ResourcesCreate } from '@/components/resources/resources-create';
import { ResourcesGrid } from '@/components/resources/resources-grid';

const statuses = [
  { value: 'true', label: 'Published' },
  { value: 'false', label: 'Not Published' }
];

export default function Page() {
  const { isLoaded } = useAuth();

  const [searchFilter, setSearchFilter] = useParams('search');
  const [statusFilter, setStatusFilter] = useParams('published');

  const published = statusFilter ? statusFilter === 'true' : undefined;
  const { records: resources, pages } = usePages(api.resources.browse, isLoaded ? { search: searchFilter.trim(), published } : 'skip');

  return (
    <ListSection
      icon={NewspaperIcon}
      title="Resources"
      records={resources}
      search={searchFilter}
      onSearch={setSearchFilter}
      filter={{ options: statuses, value: statusFilter, onValueChange: setStatusFilter }}
      renderAction={(variant) => (
        <ResourcesCreate>
          <Button
            variant={variant}
            className="min-w-50"
          >
            <PlusIcon />
            Create Resource
          </Button>
        </ResourcesCreate>
      )}
    >
      {(resources) => (
        <ResourcesGrid
          resources={resources}
          pages={pages}
        />
      )}
    </ListSection>
  );
}
