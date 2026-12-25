import { useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { showError } from '@workspace/sentry/utils/show-error';

export function useDownload() {
  const downloadFile = useMutation(api.multimedia.clientDownload);

  return (id: Id<'multimedia'>) => {
    downloadFile({ id })
      .then((url) => window.location.assign(url))
      .catch(showError);
  };
}
