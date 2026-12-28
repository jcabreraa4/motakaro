import { useMutation } from 'convex/react';
import { ExternalLinkIcon, PenIcon, StarIcon, StarOffIcon, TrashIcon } from 'lucide-react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { ResourceMetadata } from '@workspace/backend/schema';
import { showError } from '@workspace/sentry/utils/show-error';
import { ActionsMenu } from '@workspace/ui/components/custom/actions-menu';
import { DropdownMenuItem, DropdownMenuSeparator } from '@workspace/ui/components/dropdown-menu';

import { ResourcesRemove } from '@/components/resources/resources-remove';
import { ResourcesUpdate } from '@/components/resources/resources-update';

export function ResourcesMenu({ resource }: { resource: ResourceMetadata }) {
  const updateResource = useMutation(api.resources.update);

  function openExternally() {
    window.open(`/motakaro/resources/${resource._id}`, '_blank');
  }

  function handleUpdate() {
    updateResource({ id: resource._id, starred: !resource.starred })
      .then(() => toast.success(resource.starred ? 'Resource unstarred successfully.' : 'Resource starred successfully.'))
      .catch(showError);
  }

  return (
    <ActionsMenu>
      <ResourcesUpdate resource={resource}>
        <DropdownMenuItem
          className="cursor-pointer"
          onSelect={(e) => e.preventDefault()}
        >
          <PenIcon />
          Update Resource
        </DropdownMenuItem>
      </ResourcesUpdate>
      <DropdownMenuItem
        className="cursor-pointer"
        onSelect={(e) => {
          e.preventDefault();
          handleUpdate();
        }}
      >
        {resource.starred ? <StarOffIcon /> : <StarIcon />}
        {resource.starred ? 'Unmark as Favorite' : 'Mark as Favorite'}
      </DropdownMenuItem>
      <DropdownMenuItem
        onClick={openExternally}
        className="cursor-pointer"
      >
        <ExternalLinkIcon />
        Open in a new Tab
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <ResourcesRemove id={resource._id}>
        <DropdownMenuItem
          className="cursor-pointer"
          onSelect={(e) => e.preventDefault()}
        >
          <TrashIcon />
          Delete Resource
        </DropdownMenuItem>
      </ResourcesRemove>
    </ActionsMenu>
  );
}
