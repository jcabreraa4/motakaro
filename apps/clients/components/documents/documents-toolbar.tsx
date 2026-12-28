import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { PenIcon, TrashIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Document } from '@workspace/backend/schema';
import { TextToolbar } from '@workspace/documents/components/text-toolbar';
import { usePages } from '@workspace/layout/hooks/use-pages';
import { showError } from '@workspace/sentry/utils/show-error';
import { ToolbarButton } from '@workspace/ui/components/custom/toolbar';

import { DocumentsRemove } from '@/components/documents/documents-remove';
import { DocumentsUpdate } from '@/components/documents/documents-update';
import { useUpload } from '@/hooks/use-upload';

export function DocumentsToolbar({ document }: { document: Document }) {
  const { push } = useRouter();

  const uploadFile = useUpload();

  const [picking, setPicking] = useState(false); // Loads the Files on the First Opening

  const { records: files, pages } = usePages(api.multimedia.clientBrowse, picking ? { search: '' } : 'skip');

  return (
    <TextToolbar media={{ files, pages, onOpen: () => setPicking(true), onUpload: uploadFile, onError: showError }}>
      <DocumentsUpdate document={document}>
        <ToolbarButton
          icon={PenIcon}
          label="Update"
        />
      </DocumentsUpdate>
      <DocumentsRemove
        id={document._id}
        onSuccess={() => push('/documents')}
      >
        <ToolbarButton
          icon={TrashIcon}
          label="Delete"
        />
      </DocumentsRemove>
    </TextToolbar>
  );
}
