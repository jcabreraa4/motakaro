import { useRouter } from 'next/navigation';

import { format } from 'date-fns';
import { ExternalLinkIcon, PenIcon, TrashIcon } from 'lucide-react';

import type { Resource } from '@workspace/backend/schema';
import { ToolbarButton } from '@workspace/ui/components/custom/toolbar';

import { ResourcesRemove } from '@/components/resources/resources-remove';
import { ResourcesUpdate } from '@/components/resources/resources-update';

export function ResourcesToolbar({ resource }: { resource: Resource }) {
  const { push } = useRouter();

  return (
    <section className="flex items-center gap-1">
      <ResourcesUpdate resource={resource}>
        <ToolbarButton
          icon={PenIcon}
          label="Update"
        />
      </ResourcesUpdate>
      <ResourcesRemove
        id={resource._id}
        onSuccess={() => push('/motakaro/resources')}
      >
        <ToolbarButton
          icon={TrashIcon}
          label="Delete"
        />
      </ResourcesRemove>
      {resource.link && (
        <ToolbarButton
          icon={ExternalLinkIcon}
          label="Open Video"
          onClick={() => window.open(resource.link, '_blank')}
        />
      )}
      <p className="ml-auto truncate text-sm text-muted-foreground">
        {resource.published ? 'Published' : 'Not Published'} · {format(new Date(resource._creationTime), 'MMM dd, yyyy')}
      </p>
    </section>
  );
}
