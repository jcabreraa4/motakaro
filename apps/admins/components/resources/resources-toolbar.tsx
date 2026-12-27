import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { useQuery } from 'convex/react';
import { format } from 'date-fns';
import { ExternalLinkIcon, PenIcon, TrashIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Resource } from '@workspace/backend/schema';
import { extractType } from '@workspace/render/utils/extract-type';
import { EditorToolbar } from '@workspace/tiptap/components/editor-toolbar';
import { ToolbarButton, ToolbarSeparator } from '@workspace/ui/components/custom/toolbar';

import { ResourcesRemove } from '@/components/resources/resources-remove';
import { ResourcesUpdate } from '@/components/resources/resources-update';

export function ResourcesToolbar({ resource }: { resource: Resource }) {
  const { push } = useRouter();

  const [picking, setPicking] = useState(false);

  const multimedia = useQuery(api.multimedia.list, picking ? {} : 'skip');
  const images = multimedia?.filter((file) => extractType(file.type) === 'image').map((file) => ({ id: file._id, name: file.name || 'Untitled File', src: `/api/multimedia/${file._id}`, preview: file.url }));

  return (
    <section className="flex w-full items-center overflow-x-auto overflow-y-hidden">
      <div className="flex items-center gap-1">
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
      </div>
      <ToolbarSeparator />
      <EditorToolbar
        images={images}
        onImages={() => setPicking(true)}
      />
      <p className="ml-auto hidden truncate pl-4 text-sm text-muted-foreground xl:block">
        {resource.published ? 'Published' : 'Not Published'} · {format(new Date(resource._creationTime), 'MMM dd, yyyy')}
      </p>
    </section>
  );
}
