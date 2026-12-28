import { useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import { UploadDialog } from '@workspace/multimedia/components/upload-dialog';

interface MultimediaUploadProps {
  onSuccess?: () => void;
  children: React.ReactNode;
}

export function MultimediaUpload({ onSuccess, children }: MultimediaUploadProps) {
  const createFile = useMutation(api.multimedia.clientCreate);

  return (
    <UploadDialog
      onCreate={createFile}
      onSuccess={onSuccess}
    >
      {children}
    </UploadDialog>
  );
}
