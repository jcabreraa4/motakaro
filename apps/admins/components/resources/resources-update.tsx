import { useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { ResourceMetadata } from '@workspace/backend/schema';
import { RecordSheet } from '@workspace/layout/components/record-sheet';

import { ResourcesFields } from '@/components/resources/resources-fields';

interface ResourcesUpdateProps {
  resource: ResourceMetadata;
  onSuccess?: () => void;
  children: React.ReactNode;
}

export function ResourcesUpdate({ resource, onSuccess, children }: ResourcesUpdateProps) {
  const updateResource = useMutation(api.resources.update);

  const original = { name: resource.name, note: resource.note, starred: resource.starred, slug: resource.slug, thumbnail: resource.thumbnail, published: resource.published };

  return (
    <RecordSheet
      noun="Resource"
      action="update"
      original={original}
      onSave={(info) => updateResource({ id: resource._id, ...info })}
      onSuccess={onSuccess}
      trigger={children}
    >
      {(info, setInfo) => (
        <ResourcesFields
          info={info}
          setInfo={setInfo}
          original={original}
        />
      )}
    </RecordSheet>
  );
}
