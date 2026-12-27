import type { Route } from 'next';
import { useRouter } from 'next/navigation';

import { format } from 'date-fns';
import { FileTextIcon, StarIcon } from 'lucide-react';

import type { DocumentMetadata } from '@workspace/backend/schema';
import { CornerIcon } from '@workspace/ui/components/custom/corner-icon';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@workspace/ui/components/table';

import { DocumentsMenu } from '@/components/documents/documents-menu';
import { useLocation } from '@/hooks/use-location';

function DocumentsRow({ document }: { document: DocumentMetadata }) {
  const router = useRouter();
  const { base } = useLocation();

  function openInternally() {
    router.push(`${base}/documents/${document._id}` as Route);
  }

  return (
    <TableRow className="h-14 cursor-pointer">
      <TableCell
        onClick={openInternally}
        className="w-12.5 px-4"
      >
        <div className="relative w-fit">
          <FileTextIcon />
          {document.starred && (
            <CornerIcon
              icon={StarIcon}
              label="Starred"
            />
          )}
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
        <DocumentsMenu document={document} />
      </TableCell>
    </TableRow>
  );
}

export function DocumentsTable({ documents }: { documents: DocumentMetadata[] }) {
  const starredDocuments = documents.filter((document) => document.starred);
  const nonStarredDocuments = documents.filter((document) => !document.starred);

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
