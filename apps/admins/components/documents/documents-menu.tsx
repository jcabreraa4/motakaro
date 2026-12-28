import { useMutation } from 'convex/react';
import { PenIcon, TrashIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { DocumentMetadata } from '@workspace/backend/schema';
import { ActionsStar } from '@workspace/layout/components/actions-star';
import { ActionsItem } from '@workspace/ui/components/custom/actions-item';
import { ActionsMenu } from '@workspace/ui/components/custom/actions-menu';
import { ActionsOpen } from '@workspace/ui/components/custom/actions-open';
import { DropdownMenuSeparator } from '@workspace/ui/components/dropdown-menu';

import { DocumentsRemove } from '@/components/documents/documents-remove';
import { DocumentsUpdate } from '@/components/documents/documents-update';
import { useRecordPath } from '@/hooks/use-record-path';

export function DocumentsMenu({ document }: { document: DocumentMetadata }) {
  const getPath = useRecordPath();
  const updateDocument = useMutation(api.documents.update);

  return (
    <ActionsMenu>
      <DocumentsUpdate document={document}>
        <ActionsItem
          icon={PenIcon}
          label="Update Document"
          keepsOpen
        />
      </DocumentsUpdate>
      <ActionsStar
        noun="Document"
        isStarred={document.starred}
        onUpdate={(starred) => updateDocument({ id: document._id, starred })}
      />
      <ActionsOpen path={getPath('documents', document)} />
      <DropdownMenuSeparator />
      <DocumentsRemove id={document._id}>
        <ActionsItem
          icon={TrashIcon}
          label="Delete Document"
          keepsOpen
        />
      </DocumentsRemove>
    </ActionsMenu>
  );
}
