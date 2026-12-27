import { useMutation } from 'convex/react';
import { ExternalLinkIcon, PenIcon, StarIcon, StarOffIcon, TrashIcon } from 'lucide-react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { DocumentMetadata } from '@workspace/backend/schema';
import { showError } from '@workspace/sentry/utils/show-error';
import { ActionsMenu } from '@workspace/ui/components/custom/actions-menu';
import { DropdownMenuItem, DropdownMenuSeparator } from '@workspace/ui/components/dropdown-menu';

import { DocumentsRemove } from '@/components/documents/documents-remove';
import { DocumentsUpdate } from '@/components/documents/documents-update';

export function DocumentsMenu({ document }: { document: DocumentMetadata }) {
  const updateDocument = useMutation(api.documents.clientUpdate);

  function openExternally() {
    window.open(`/documents/${document._id}`, '_blank');
  }

  function handleUpdate() {
    updateDocument({ id: document._id, clientStarred: !document.clientStarred })
      .then(() => toast.success(document.clientStarred ? 'Document unstarred successfully.' : 'Document starred successfully.'))
      .catch(showError);
  }

  return (
    <ActionsMenu>
      <DocumentsUpdate document={document}>
        <DropdownMenuItem
          className="cursor-pointer"
          onSelect={(e) => e.preventDefault()}
        >
          <PenIcon />
          Update Document
        </DropdownMenuItem>
      </DocumentsUpdate>
      <DropdownMenuItem
        className="cursor-pointer"
        onSelect={(e) => {
          e.preventDefault();
          handleUpdate();
        }}
      >
        {document.clientStarred ? <StarOffIcon /> : <StarIcon />}
        {document.clientStarred ? 'Unmark as Favorite' : 'Mark as Favorite'}
      </DropdownMenuItem>
      <DropdownMenuItem
        onClick={openExternally}
        className="cursor-pointer"
      >
        <ExternalLinkIcon />
        Open in a new Tab
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DocumentsRemove id={document._id}>
        <DropdownMenuItem
          className="cursor-pointer"
          onSelect={(e) => e.preventDefault()}
        >
          <TrashIcon />
          Delete Document
        </DropdownMenuItem>
      </DocumentsRemove>
    </ActionsMenu>
  );
}
