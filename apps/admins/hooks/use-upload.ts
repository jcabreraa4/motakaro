import { useUploadFile } from '@convex-dev/r2/react';
import { useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { getUploadError } from '@workspace/backend/uploads';

// Saves a File in the Library
export function useUpload(organizationId?: Id<'organizations'>) {
  const createFile = useMutation(api.multimedia.create);
  const uploadFile = useUploadFile({ generateUploadUrl: api.multimedia.sharedPrivateUpload, syncMetadata: api.multimedia.sharedPrivateSync });

  return async (file: File) => {
    const error = getUploadError(file);
    if (error) throw new Error(error);
    const key = await uploadFile(file);
    return await createFile({ name: file.name, key, bucket: 'private', type: file.type, size: file.size, organizationId });
  };
}
