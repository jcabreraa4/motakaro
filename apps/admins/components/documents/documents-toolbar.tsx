import type { Route } from 'next';
import { useRouter } from 'next/navigation';

import { PenIcon, TrashIcon } from 'lucide-react';

import type { Document } from '@workspace/backend/schema';
import { TextToolbar } from '@workspace/documents/components/text-toolbar';
import { ToolbarButton } from '@workspace/ui/components/custom/toolbar';

import { DocumentsRemove } from '@/components/documents/documents-remove';
import { DocumentsUpdate } from '@/components/documents/documents-update';
import { useLocation } from '@/hooks/use-location';
import { useMedia } from '@/hooks/use-media';

export function DocumentsToolbar({ document }: { document: Document }) {
  const { push } = useRouter();
  const { base } = useLocation();

  const media = useMedia(document.organizationId);

  return (
    <TextToolbar media={media}>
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
    </TextToolbar>
  );
}
