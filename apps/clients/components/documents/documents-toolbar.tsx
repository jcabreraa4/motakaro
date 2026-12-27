import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { useQuery } from 'convex/react';
import { PenIcon, PrinterIcon, TrashIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Document } from '@workspace/backend/schema';
import { showError } from '@workspace/sentry/utils/show-error';
import { EditorToolbar } from '@workspace/tiptap/components/editor-toolbar';
import { ToolbarButton, ToolbarSeparator } from '@workspace/ui/components/custom/toolbar';

import { DocumentsRemove } from '@/components/documents/documents-remove';
import { DocumentsUpdate } from '@/components/documents/documents-update';
import { useUpload } from '@/hooks/use-upload';

export function DocumentsToolbar({ document }: { document: Document }) {
  const { push } = useRouter();

  const uploadFile = useUpload();

  const [picking, setPicking] = useState(false); // Loads the Files on the First Opening

  const files = useQuery(api.multimedia.clientList, picking ? {} : 'skip');

  return (
    <section className="flex w-full items-center overflow-x-auto overflow-y-hidden print:hidden">
      <div className="hidden items-center gap-1 lg:flex">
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
        <ToolbarButton
          icon={PrinterIcon}
          label="Print"
          onClick={() => window.print()}
        />
      </div>
      <ToolbarSeparator className="hidden lg:flex" />
      <EditorToolbar media={{ files, onOpen: () => setPicking(true), onUpload: uploadFile, onError: showError }} />
    </section>
  );
}
