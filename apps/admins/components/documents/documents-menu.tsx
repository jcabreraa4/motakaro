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
import { useRecordPath } from '@/hooks/use-record-path';

export function DocumentsMenu({ document }: { document: DocumentMetadata }) {
  const getPath = useRecordPath();
  const updateDocument = useMutation(api.documents.update);

  function openExternally() {
    window.open(getPath('documents', document), '_blank');
  }

  function handleUpdate() {
    updateDocument({ id: document._id, starred: !document.starred })
      .then(() => toast.success(document.starred ? 'Document unstarred successfully.' : 'Document starred successfully.'))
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
        {document.starred ? <StarOffIcon /> : <StarIcon />}
        {document.starred ? 'Unmark as Favorite' : 'Mark as Favorite'}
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
