import { useQuery } from 'convex/react';
import { NewspaperIcon } from 'lucide-react';

import { AgentsLoader, AgentsRecord } from '@workspace/agents/components/agents-record';
import { api } from '@workspace/backend/_generated/api';

import { ResourcesMenu } from '@/components/resources/resources-menu';
import { useOpenRecord } from '@/hooks/use-open-record';

export function ResourcesRecord({ id }: { id: string }) {
  const resource = useQuery(api.resources.get, { id });
  const openRecord = useOpenRecord();

  return (
    <AgentsLoader record={resource}>
      {(resource) => (
        <AgentsRecord
          icon={NewspaperIcon}
          image={resource.thumbnail}
          title={resource.name || 'Untitled Resource'}
          description={resource.published ? 'Published' : 'Not Published'}
          isStarred={resource.starred}
          actions={<ResourcesMenu resource={resource} />}
          onOpen={() => openRecord('resources', resource)}
        />
      )}
    </AgentsLoader>
  );
}
