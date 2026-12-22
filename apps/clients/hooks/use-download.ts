import { useMutation } from 'convex/react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';

export function useDownload() {
  const downloadFile = useMutation(api.multimedia.clientDownload);

  return (id: Id<'multimedia'>) => {
    downloadFile({ id })
      .then((url) => window.location.assign(url))
      .catch(() => toast.error('An internal error has occurred.'));
  };
}
