import { useMutation } from 'convex/react';
import { PenIcon, TrashIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { ClientDocument } from '@workspace/backend/schema';
import { ActionsStar } from '@workspace/layout/components/actions-star';
import { ActionsItem } from '@workspace/ui/components/custom/actions-item';
import { ActionsMenu } from '@workspace/ui/components/custom/actions-menu';
import { ActionsOpen } from '@workspace/ui/components/custom/actions-open';
import { DropdownMenuSeparator } from '@workspace/ui/components/dropdown-menu';

import { DocumentsRemove } from '@/components/documents/documents-remove';
import { DocumentsUpdate } from '@/components/documents/documents-update';

export function DocumentsMenu({ document }: { document: ClientDocument }) {
  const updateDocument = useMutation(api.documents.clientUpdate);

  return (
    <ActionsMenu>
      <DocumentsUpdate document={document}>
        <ActionsItem
          icon={PenIcon}
          label="Update Document"
          isKeptOpen
        />
      </DocumentsUpdate>
      <ActionsStar
        noun="Document"
        isStarred={document.clientStarred}
        onUpdate={(clientStarred) => updateDocument({ id: document._id, clientStarred })}
      />
      <ActionsOpen path={`/documents/${document._id}`} />
      <DropdownMenuSeparator />
      <DocumentsRemove id={document._id}>
        <ActionsItem
          icon={TrashIcon}
          label="Delete Document"
          isKeptOpen
        />
      </DocumentsRemove>
    </ActionsMenu>
  );
}
