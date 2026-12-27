import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { useQuery } from 'convex/react';
import { PenIcon, PrinterIcon, TrashIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Document } from '@workspace/backend/schema';
import { extractType } from '@workspace/render/utils/extract-type';
import { EditorToolbar } from '@workspace/tiptap/components/editor-toolbar';
import { ToolbarButton, ToolbarSeparator } from '@workspace/ui/components/custom/toolbar';

import { DocumentsRemove } from '@/components/documents/documents-remove';
import { DocumentsUpdate } from '@/components/documents/documents-update';
import { useLocation } from '@/hooks/use-location';

export function DocumentsToolbar({ document }: { document: Document }) {
  const { push } = useRouter();
  const { base } = useLocation();

  const [picking, setPicking] = useState(false); // Loads the Images on the First Opening

  const multimedia = useQuery(api.multimedia.list, picking ? { organizationId: document.organizationId } : 'skip');
  const images = multimedia?.filter((file) => extractType(file.type) === 'image').map((file) => ({ id: file._id, name: file.name || 'Untitled File', src: `/api/multimedia/${file._id}`, preview: file.url, hidden: !!file.organizationId && !file.clientVisible }));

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
          onSuccess={() => push(`${base}/documents` as Route)}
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
      <EditorToolbar
        images={images}
        onImages={() => setPicking(true)}
      />
    </section>
  );
}
