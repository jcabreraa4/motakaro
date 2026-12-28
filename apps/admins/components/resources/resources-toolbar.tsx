import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { PenIcon, TrashIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Resource } from '@workspace/backend/schema';
import { TextToolbar } from '@workspace/documents/components/text-toolbar';
import { usePages } from '@workspace/layout/hooks/use-pages';
import { showError } from '@workspace/sentry/utils/show-error';
import { ToolbarButton } from '@workspace/ui/components/custom/toolbar';

import { ResourcesRemove } from '@/components/resources/resources-remove';
import { ResourcesUpdate } from '@/components/resources/resources-update';
import { useUpload } from '@/hooks/use-upload';

export function ResourcesToolbar({ resource }: { resource: Resource }) {
  const { push } = useRouter();

  const uploadFile = useUpload();

  const [picking, setPicking] = useState(false); // Loads the Files on the First Opening

  const { records: files, pages } = usePages(api.multimedia.browse, picking ? { search: '' } : 'skip');

  return (
    <TextToolbar media={{ files, pages, onOpen: () => setPicking(true), onUpload: uploadFile, onError: showError }}>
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
