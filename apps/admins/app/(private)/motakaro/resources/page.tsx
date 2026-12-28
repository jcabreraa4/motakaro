'use client';

import { useAuth } from '@clerk/nextjs';
import { useQuery } from 'convex/react';
import { NewspaperIcon, PlusIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { matchesWords, toWords } from '@workspace/backend/words';
import { ListSection } from '@workspace/layout/components/list-section';
import { Button } from '@workspace/ui/components/button';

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
    const matchesSearch = matchesWords(toWords(resource.name, resource._id), searchFilter);
    const matchesStatus = statusFilter === '' || resource.published === (statusFilter === 'true');
    return matchesSearch && matchesStatus;
  });

  return (
    <ListSection
      icon={NewspaperIcon}
      title="Resources"
      records={filtered}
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
      {(resources) => <ResourcesTable resources={resources} />}
    </ListSection>
  );
}
