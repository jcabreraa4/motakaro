import type { Route } from 'next';
import { useRouter } from 'next/navigation';

import { format } from 'date-fns';
import { FileTextIcon, StarIcon } from 'lucide-react';

import type { DocumentMetadata, DocumentsSort } from '@workspace/backend/schema';
import { CornerIcon } from '@workspace/ui/components/custom/corner-icon';
import { DataTable, createColumns } from '@workspace/ui/components/custom/data-table';

import { DocumentsMenu } from '@/components/documents/documents-menu';
import { useLocation } from '@/hooks/use-location';

const { accessor, columns: defineColumns, display } = createColumns<DocumentMetadata>();

const columns = defineColumns([
  accessor('name', {
    header: 'Name',
    cell: ({ row, getValue }) => (
      <div className="flex items-center gap-6 pl-2">
        <div className="relative">
          <FileTextIcon />
          {row.original.starred && (
            <CornerIcon
              icon={StarIcon}
              label="Starred"
            />
          )}
        </div>
        <span className="w-35 max-w-120 truncate font-medium md:w-fit">{getValue() || 'Untitled Document'}</span>
      </div>
    )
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
  sort?: DocumentsSort;
  onSort?: (sort?: DocumentsSort) => void; // Not Available in Searches
}

export function DocumentsTable({ documents, hasMore, loadMore, sort, onSort }: DocumentsTableProps) {
  const { push } = useRouter();
  const { base } = useLocation();

  return (
    <DataTable
      columns={columns}
      records={documents}
      hasMore={hasMore}
      loadMore={loadMore}
      sort={sort}
      onSort={onSort}
      onOpen={({ _id }) => push(`${base}/documents/${_id}` as Route)}
    />
  );
}
