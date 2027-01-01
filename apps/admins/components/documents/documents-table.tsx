import type { Route } from 'next';
import { useRouter } from 'next/navigation';

import { useMutation } from 'convex/react';
import { FileTextIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Document } from '@workspace/backend/schema';
import { SelectionRemove } from '@workspace/layout/components/selection-remove';
import { DataTable, type TablePages } from '@workspace/ui/components/custom/data-table';
import { createColumns } from '@workspace/ui/lib/table-columns';

import { DocumentsMenu } from '@/components/documents/documents-menu';
import { useLocation } from '@/hooks/use-location';

const columns = createColumns<Document>(({ name, created, updated, actions }) => [
  name({
    isStarred: (document) => document.starred,
    getName: (document) => document.name || 'Untitled Document',
    renderIcon: () => <FileTextIcon />
  }),
  created(),
  updated(),
  actions((document) => <DocumentsMenu document={document} />)
]);

export function DocumentsTable({ documents, pages }: { documents: Document[]; pages: TablePages }) {
  const { push } = useRouter();
  const { base } = useLocation();
  const removeDocument = useMutation(api.documents.remove);

  return (
    <DataTable
      columns={columns}
      records={documents}
      pages={pages}
      onOpen={({ _id }) => push(`${base}/documents/${_id}` as Route)}
      renderSelection={(documents) => (
        <SelectionRemove
          records={documents}
          onRemove={removeDocument}
        />
      )}
    />
  );
}
