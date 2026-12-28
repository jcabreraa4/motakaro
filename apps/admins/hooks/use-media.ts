import { useState } from 'react';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { usePages } from '@workspace/layout/hooks/use-pages';
import { showError } from '@workspace/sentry/utils/show-error';
import type { PickerMedia } from '@workspace/ui/components/custom/media-picker';

import { useUpload } from '@/hooks/use-upload';

// The Files of Motakaro or of an Organization, to Choose One
export function useMedia(organizationId?: Id<'organizations'>): PickerMedia {
  const uploadFile = useUpload(organizationId);

  const [picking, setPicking] = useState(false); // Loads the Files on the First Opening

  const { records: multimedia, pages } = usePages(api.multimedia.browse, picking ? { search: '', organizationId } : 'skip');
  const files = multimedia?.map((file) => ({ ...file, hidden: !!organizationId && !file.clientVisible }));

  return { files, pages, onOpen: () => setPicking(true), onUpload: uploadFile, onError: showError };
}
