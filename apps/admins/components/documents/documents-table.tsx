import type { Route } from 'next';
import { useRouter } from 'next/navigation';

import { format } from 'date-fns';
import { FileTextIcon, StarIcon } from 'lucide-react';

import type { DocumentMetadata } from '@workspace/backend/schema';
import { CornerIcon } from '@workspace/ui/components/custom/corner-icon';
import { DataTable, createColumns } from '@workspace/ui/components/custom/data-table';

import { DocumentsMenu } from '@/components/documents/documents-menu';
import { useLocation } from '@/hooks/use-location';

const { accessor, columns: defineColumns, display } = createColumns<DocumentMetadata>();

const columns = defineColumns([
  display({
    id: 'icon',
    header: 'Name',
    meta: { className: 'w-12.5' },
    cell: ({ row }) => (
      <div className="relative ml-2 w-fit">
        <FileTextIcon />
        {row.original.starred && (
          <CornerIcon
            icon={StarIcon}
            label="Starred"
          />
        )}
      </div>
    )
  }),
  accessor('name', {
    header: '',
    meta: { className: 'font-medium' },
    cell: ({ getValue }) => <div className="w-35 max-w-120 truncate md:w-fit">{getValue() || 'Untitled Document'}</div>
  }),
  accessor('_creationTime', {
    header: 'Created',
    meta: { className: 'hidden lg:table-cell' },
    cell: ({ getValue }) => <span className="text-muted-foreground">{format(getValue(), 'MMM dd, yyyy')}</span>
  }),
  accessor('updated', {
    header: 'Updated',
    meta: { className: 'hidden md:table-cell' },
    cell: ({ getValue }) => <span className="text-muted-foreground">{format(getValue(), 'MMM dd, yyyy')}</span>
  }),
  display({
    id: 'actions',
    header: 'Actions',
    meta: { className: 'text-right' },
    cell: ({ row }) => <DocumentsMenu document={row.original} />
  })
]);

interface DocumentsTableProps {
  documents: DocumentMetadata[];
  hasMore: boolean;
  loadMore: () => void;
}

export function DocumentsTable({ documents, hasMore, loadMore }: DocumentsTableProps) {
  const { push } = useRouter();
  const { base } = useLocation();

  return (
    <DataTable
      columns={columns}
      records={documents}
      hasMore={hasMore}
      loadMore={loadMore}
      onOpen={({ _id }) => push(`${base}/documents/${_id}` as Route)}
    />
  );
}
