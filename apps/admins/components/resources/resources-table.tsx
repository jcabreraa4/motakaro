import { FastLink } from '@fast-link/next';

import type { Resource } from '@workspace/backend/schema';

import { ResourcesInfo } from '@/components/resources/resources-info';
import { ResourcesMenu } from '@/components/resources/resources-menu';
import { ResourcesPreview } from '@/components/resources/resources-preview';

function ResourcesItem({ resource }: { resource: Resource }) {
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
        <ResourcesMenu resource={resource} />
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
