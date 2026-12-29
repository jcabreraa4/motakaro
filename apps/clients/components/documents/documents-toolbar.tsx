import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { PenIcon, TrashIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { ClientDocument } from '@workspace/backend/schema';
import { TextToolbar } from '@workspace/documents/components/text-toolbar';
import { usePages } from '@workspace/layout/hooks/use-pages';
import { showError } from '@workspace/sentry/utils/show-error';
import { ToolbarButton } from '@workspace/ui/components/custom/toolbar';

import { DocumentsRemove } from '@/components/documents/documents-remove';
import { DocumentsUpdate } from '@/components/documents/documents-update';
import { useUpload } from '@/hooks/use-upload';

export function DocumentsToolbar({ document }: { document: ClientDocument }) {
  const { push } = useRouter();

  const uploadFile = useUpload();

  const [isPicking, setIsPicking] = useState(false); // Load on First Opening

  const { records: files, pages } = usePages(api.multimedia.clientBrowse, isPicking ? { search: '' } : 'skip');

  return (
    <TextToolbar media={{ files, pages, onOpen: () => setIsPicking(true), onUpload: uploadFile, onError: showError }}>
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
