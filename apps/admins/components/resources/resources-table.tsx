import { FastLink } from '@fast-link/next';
import { useMutation } from 'convex/react';
import { ExternalLinkIcon, PenIcon, StarIcon, StarOffIcon, TrashIcon, VideoIcon } from 'lucide-react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Resource } from '@workspace/backend/schema';
import { showError } from '@workspace/sentry/utils/show-error';
import { ActionsMenu } from '@workspace/ui/components/custom/actions-menu';
import { DropdownMenuItem, DropdownMenuSeparator } from '@workspace/ui/components/dropdown-menu';

import { ResourcesInfo } from '@/components/resources/resources-info';
import { ResourcesPreview } from '@/components/resources/resources-preview';
import { ResourcesRemove } from '@/components/resources/resources-remove';
import { ResourcesUpdate } from '@/components/resources/resources-update';

function ResourcesItem({ resource }: { resource: Resource }) {
  const updateResource = useMutation(api.resources.update);

  function handleUpdate() {
    updateResource({ id: resource._id, starred: !resource.starred })
      .then(() => toast.success(resource.starred ? 'Resource unstarred successfully.' : 'Resource starred successfully.'))
      .catch(showError);
  }

  function openExternally() {
    window.open(`/motakaro/resources/${resource._id}`, '_blank');
  }

  function openLink() {
    if (resource.link) window.open(resource.link, '_blank');
    else toast.error('No video attached.');
  }

  return (
    <div className="flex flex-col gap-4">
      <FastLink href={`/motakaro/resources/${resource._id}`}>
        <ResourcesPreview
          src={resource.thumbnail}
          className="cursor-pointer"
        />
      </FastLink>
      <div className="flex items-start gap-3">
        <ResourcesInfo
          name={resource.name}
          published={resource.published}
          isStarred={resource.starred}
          className="flex-1"
        />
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
            onClick={openLink}
            className="cursor-pointer"
          >
            <VideoIcon />
            Open Video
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
      </div>
    </div>
  );
}

export function ResourcesTable({ resources }: { resources: Resource[] }) {
  const starredResources = resources.filter((file) => file.starred);
  const nonStarredResources = resources.filter((file) => !file.starred);

  return (
    <section className="@container flex min-h-0 flex-1 flex-col gap-8 overflow-y-auto">
      {starredResources.length != 0 && (
        <div className="grid grid-flow-row grid-cols-1 gap-8 @lg:grid-cols-2 @4xl:grid-cols-3 @6xl:grid-cols-4">
          {starredResources.map((resource) => (
            <ResourcesItem
              key={resource._id}
              resource={resource}
            />
          ))}
        </div>
      )}
      {nonStarredResources.length != 0 && (
        <div className="grid grid-flow-row grid-cols-1 gap-8 @lg:grid-cols-2 @4xl:grid-cols-3 @6xl:grid-cols-4">
          {nonStarredResources.map((resource) => (
            <ResourcesItem
              key={resource._id}
              resource={resource}
            />
          ))}
        </div>
      )}
      <div className="py-0.5 lg:hidden" />
    </section>
  );
}
