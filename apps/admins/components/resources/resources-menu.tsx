import { useMutation } from 'convex/react';
import { PenIcon, TrashIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { ResourceMetadata } from '@workspace/backend/schema';
import { ActionsStar } from '@workspace/layout/components/actions-star';
import { ActionsItem } from '@workspace/ui/components/custom/actions-item';
import { ActionsMenu } from '@workspace/ui/components/custom/actions-menu';
import { ActionsOpen } from '@workspace/ui/components/custom/actions-open';
import { DropdownMenuSeparator } from '@workspace/ui/components/dropdown-menu';

import { ResourcesRemove } from '@/components/resources/resources-remove';
import { ResourcesUpdate } from '@/components/resources/resources-update';

export function ResourcesMenu({ resource }: { resource: ResourceMetadata }) {
  const updateResource = useMutation(api.resources.update);

  return (
    <ActionsMenu>
      <ResourcesUpdate resource={resource}>
        <ActionsItem
          icon={PenIcon}
          label="Update Resource"
          keepsOpen
        />
      </ResourcesUpdate>
      <ActionsStar
        noun="Resource"
        isStarred={resource.starred}
        onUpdate={(starred) => updateResource({ id: resource._id, starred })}
      />
      <ActionsOpen path={`/motakaro/resources/${resource._id}`} />
      <DropdownMenuSeparator />
      <ResourcesRemove id={resource._id}>
        <ActionsItem
          icon={TrashIcon}
          label="Delete Resource"
          keepsOpen
        />
      </ResourcesRemove>
    </ActionsMenu>
  );
}
