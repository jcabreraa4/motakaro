import { FastLink } from '@fast-link/next';

import type { ResourceMetadata } from '@workspace/backend/schema';
import { DataGrid } from '@workspace/ui/components/custom/data-grid';
import type { LoadMoreProps } from '@workspace/ui/components/custom/load-more';

import { ResourcesInfo } from '@/components/resources/resources-info';
import { ResourcesMenu } from '@/components/resources/resources-menu';
import { ResourcesPreview } from '@/components/resources/resources-preview';

function ResourcesItem({ resource }: { resource: ResourceMetadata }) {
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

export function ResourcesGrid({ resources, pages }: { resources: ResourceMetadata[]; pages: LoadMoreProps }) {
  return (
    <DataGrid
      records={resources}
      pages={pages}
      isStarred={(resource) => resource.starred}
      renderItem={(resource) => <ResourcesItem resource={resource} />}
    />
  );
}
