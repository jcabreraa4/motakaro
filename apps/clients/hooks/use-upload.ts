import { useUploadFile } from '@convex-dev/r2/react';
import { useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import { getUploadError } from '@workspace/backend/uploads';

// Saves a File in the Library
export function useUpload() {
  const createFile = useMutation(api.multimedia.clientCreate);
  const uploadFile = useUploadFile({ generateUploadUrl: api.multimedia.sharedPrivateUpload, syncMetadata: api.multimedia.sharedPrivateSync });

  return async (file: File) => {
    const error = getUploadError(file);
    if (error) throw new Error(error);
    const key = await uploadFile(file);
    return await createFile({ name: file.name, key, bucket: 'private', type: file.type, size: file.size });
  };
}
