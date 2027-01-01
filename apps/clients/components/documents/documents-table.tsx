import { useRouter } from 'next/navigation';

import { useMutation } from 'convex/react';
import { FileTextIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { ClientDocument } from '@workspace/backend/schema';
import { SelectionRemove } from '@workspace/layout/components/selection-remove';
import { DataTable, type TablePages } from '@workspace/ui/components/custom/data-table';
import { createColumns } from '@workspace/ui/lib/table-columns';

import { DocumentsMenu } from '@/components/documents/documents-menu';

const columns = createColumns<ClientDocument>(({ name, created, updated, actions }) => [
  name({
    isStarred: (document) => document.clientStarred,
    getName: (document) => document.name || 'Untitled Document',
    renderIcon: () => <FileTextIcon />
  }),
  created(),
  updated(),
  actions((document) => <DocumentsMenu document={document} />)
]);

export function DocumentsTable({ documents, pages }: { documents: ClientDocument[]; pages: TablePages }) {
  const { push } = useRouter();
  const removeDocument = useMutation(api.documents.clientRemove);

  return (
    <DataTable
      columns={columns}
      records={documents}
      pages={pages}
      onOpen={({ _id }) => push(`/documents/${_id}`)}
      renderSelection={(documents) => (
        <SelectionRemove
          records={documents}
          onRemove={removeDocument}
        />
      )}
    />
  );
}
