import { useRouter } from 'next/navigation';

import { PenIcon, TrashIcon } from 'lucide-react';

import type { Resource } from '@workspace/backend/schema';
import { TextToolbar } from '@workspace/documents/components/text-toolbar';
import { ToolbarButton } from '@workspace/ui/components/custom/toolbar';

import { ResourcesRemove } from '@/components/resources/resources-remove';
import { ResourcesUpdate } from '@/components/resources/resources-update';
import { useMedia } from '@/hooks/use-media';

export function ResourcesToolbar({ resource }: { resource: Resource }) {
  const { push } = useRouter();

  const media = useMedia();

  return (
    <TextToolbar media={media}>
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
    </TextToolbar>
  );
}
