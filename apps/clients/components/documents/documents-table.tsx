import { useRouter } from 'next/navigation';

import { useMutation } from 'convex/react';
import { format } from 'date-fns';
import { ExternalLinkIcon, FileTextIcon, MoreHorizontalIcon, PenIcon, StarIcon, StarOffIcon, TrashIcon } from 'lucide-react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { DocumentMetadata } from '@workspace/backend/schema';
import { showError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@workspace/ui/components/dropdown-menu';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@workspace/ui/components/table';

import { DocumentsRemove } from '@/components/documents/documents-remove';
import { DocumentsUpdate } from '@/components/documents/documents-update';

function DocumentsRow({ document }: { document: DocumentMetadata }) {
  const router = useRouter();
  const updateDocument = useMutation(api.documents.clientUpdate);

  function openInternally() {
    router.push(`/documents/${document._id}`);
  }

  function openExternally() {
    window.open(`/documents/${document._id}`, '_blank');
  }

  function handleUpdate() {
    updateDocument({ id: document._id, clientStarred: !document.clientStarred })
      .then(() => toast.success(document.clientStarred ? 'Document unstarred successfully.' : 'Document starred successfully.'))
      .catch(showError);
  }

  return (
    <TableRow className="h-14 cursor-pointer">
      <TableCell
        onClick={openInternally}
        className="w-12.5 px-4"
      >
        <div className="relative w-fit">
          <FileTextIcon />
          {document.clientStarred && <StarIcon className="absolute -right-1.5 -bottom-1.5 size-4.5 fill-yellow-500 text-background" />}
        </div>
      </TableCell>
      <TableCell
        onClick={openInternally}
        className="font-medium"
      >
        <div className="w-35 max-w-120 truncate md:w-fit">{document.name || 'Untitled Document'}</div>
      </TableCell>
      <TableCell
        onClick={openInternally}
        className="hidden text-muted-foreground lg:table-cell"
      >
        {format(new Date(document._creationTime), 'MMM dd, yyyy')}
      </TableCell>
      <TableCell
        onClick={openInternally}
        className="hidden text-muted-foreground md:table-cell"
      >
        {format(new Date(document.updated), 'MMM dd, yyyy')}
      </TableCell>
      <TableCell className="text-right">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="size-8 cursor-pointer"
            >
              <MoreHorizontalIcon />
              <span className="sr-only">Open menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-fit"
          >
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
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  );
}

export function DocumentsTable({ documents }: { documents: DocumentMetadata[] }) {
  const starredDocuments = documents.filter((document) => document.clientStarred);
  const nonStarredDocuments = documents.filter((document) => !document.clientStarred);

  return (
    <section className="h-0 flex-1 overflow-y-auto">
      <Table>
        <TableHeader>
          <TableRow className="border-none hover:bg-transparent">
            <TableHead>Name</TableHead>
            <TableHead>&nbsp;</TableHead>
            <TableHead className="hidden lg:table-cell">Created</TableHead>
            <TableHead className="hidden md:table-cell">Updated</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {starredDocuments.map((document) => (
            <DocumentsRow
              key={document._id}
              document={document}
            />
          ))}
          {nonStarredDocuments.map((document) => (
            <DocumentsRow
              key={document._id}
              document={document}
            />
          ))}
        </TableBody>
      </Table>
    </section>
  );
}
