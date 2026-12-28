'use client';

import { useRouter } from 'next/navigation';

import { useAuth } from '@clerk/nextjs';
import { FileTextIcon, PlusIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { ListSection } from '@workspace/layout/components/list-section';
import { usePages } from '@workspace/layout/hooks/use-pages';
import { useParams } from '@workspace/layout/hooks/use-params';
import { Button } from '@workspace/ui/components/button';

import { DocumentsCreate } from '@/components/documents/documents-create';
import { DocumentsTable } from '@/components/documents/documents-table';

export default function Page() {
  const { push } = useRouter();
  const { isLoaded } = useAuth();

  const [searchFilter, setSearchFilter] = useParams('search');

  const { records: documents, pages } = usePages(api.documents.clientBrowse, isLoaded ? { search: searchFilter.trim() } : 'skip');

  return (
    <ListSection
      icon={FileTextIcon}
      title="Documents"
      records={documents}
      search={searchFilter}
      onSearch={setSearchFilter}
      renderAction={(variant) => (
        <DocumentsCreate onSuccess={(id) => push(`/documents/${id}`)}>
          <Button
            variant={variant}
            className="min-w-50"
          >
            <PlusIcon />
            Create Document
          </Button>
        </DocumentsCreate>
      )}
    >
      {(documents) => (
        <DocumentsTable
          documents={documents}
          pages={pages}
        />
      )}
    </ListSection>
  );
}
