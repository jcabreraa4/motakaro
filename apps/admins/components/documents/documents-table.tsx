import type { Route } from 'next';
import { useRouter } from 'next/navigation';

import { FileTextIcon } from 'lucide-react';

import type { DocumentMetadata } from '@workspace/backend/schema';
import { DataTable, type TablePages } from '@workspace/ui/components/custom/data-table';
import { createColumns } from '@workspace/ui/lib/table-columns';

import { DocumentsMenu } from '@/components/documents/documents-menu';
import { useLocation } from '@/hooks/use-location';

const columns = createColumns<DocumentMetadata>(({ name, created, updated, actions }) => [
  name({
    isStarred: (document) => document.starred,
    getName: (document) => document.name || 'Untitled Document',
    renderIcon: () => <FileTextIcon />
  }),
  created(),
  updated(),
  actions((document) => <DocumentsMenu document={document} />)
]);

export function DocumentsTable({ documents, pages }: { documents: DocumentMetadata[]; pages: TablePages }) {
  const { push } = useRouter();
  const { base } = useLocation();

  return (
    <DataTable
      columns={columns}
      records={documents}
      pages={pages}
      onOpen={({ _id }) => push(`${base}/documents/${_id}` as Route)}
    />
  );
}
