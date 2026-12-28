import { useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import { RecordSheet } from '@workspace/layout/components/record-sheet';

import { ResourcesFields, emptyResource } from '@/components/resources/resources-fields';

interface ResourcesCreateProps {
  onSuccess?: () => void;
  children: React.ReactNode;
}

export function ResourcesCreate({ onSuccess, children }: ResourcesCreateProps) {
  const createResource = useMutation(api.resources.create);

  return (
    <RecordSheet
      noun="Resource"
      action="create"
      original={emptyResource}
      onSave={createResource}
      onSuccess={onSuccess}
      trigger={children}
    >
      {(info, setInfo) => (
        <ResourcesFields
          info={info}
          setInfo={setInfo}
        />
      )}
    </RecordSheet>
  );
}
