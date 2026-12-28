import { useRouter } from 'next/navigation';

import { FileTextIcon } from 'lucide-react';

import type { DocumentMetadata } from '@workspace/backend/schema';
import { DataTable, type TablePages } from '@workspace/ui/components/custom/data-table';
import { createColumns } from '@workspace/ui/lib/table-columns';

import { DocumentsMenu } from '@/components/documents/documents-menu';

const columns = createColumns<DocumentMetadata>(({ name, created, updated, actions }) => [
  name({
    isStarred: (document) => document.clientStarred,
    getName: (document) => document.name || 'Untitled Document',
    renderIcon: () => <FileTextIcon />
  }),
  created(),
  updated(),
  actions((document) => <DocumentsMenu document={document} />)
]);

export function DocumentsTable({ documents, pages }: { documents: DocumentMetadata[]; pages: TablePages }) {
  const { push } = useRouter();

  return (
    <DataTable
      columns={columns}
      records={documents}
      pages={pages}
      onOpen={({ _id }) => push(`/documents/${_id}`)}
    />
  );
}
