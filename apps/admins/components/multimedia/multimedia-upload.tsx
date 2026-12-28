import { useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { UploadDialog } from '@workspace/multimedia/components/upload-dialog';

interface MultimediaUploadProps {
  organizationId?: Id<'organizations'>;
  onSuccess?: () => void;
  children: React.ReactNode;
}

export function MultimediaUpload({ organizationId, onSuccess, children }: MultimediaUploadProps) {
  const createFile = useMutation(api.multimedia.create);

  return (
    <UploadDialog
      onCreate={(file) => createFile({ ...file, organizationId })}
      onSuccess={onSuccess}
    >
      {children}
    </UploadDialog>
  );
}
