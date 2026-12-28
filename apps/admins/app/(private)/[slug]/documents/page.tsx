'use client';

import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { useAuth } from '@clerk/nextjs';
import { FileTextIcon, PlusIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { DocumentsSort } from '@workspace/backend/schema';
import { InsetSection } from '@workspace/layout/components/inset-section';
import { usePages } from '@workspace/layout/hooks/use-pages';
import { Button } from '@workspace/ui/components/button';
import { EmptySection } from '@workspace/ui/components/custom/empty-section';
import { GenericLoader } from '@workspace/ui/components/custom/generic-loader';
import { SearchInput } from '@workspace/ui/components/custom/search-input';

import { DocumentsCreate } from '@/components/documents/documents-create';
import { DocumentsTable } from '@/components/documents/documents-table';
import { useLocation } from '@/hooks/use-location';
import { useOrganizations } from '@/hooks/use-organizations';
import { useParams } from '@/hooks/use-params';

export default function Page() {
  const { push } = useRouter();
  const { isLoaded } = useAuth();
  const { base } = useLocation();
  const { organizationId } = useOrganizations();

  const [searchFilter, setSearchFilter] = useParams('search');
  const [sort, setSort] = useState<DocumentsSort>();

  const { records: documents, hasMore, loadMore } = usePages(api.documents.list, isLoaded ? { organizationId, search: searchFilter.trim(), sort } : 'skip');

  return (
    <InsetSection className="flex flex-col gap-3 md:gap-4">
      <section className="flex flex-col gap-3 lg:flex-row lg:gap-4">
        <SearchInput
          disabled={!searchFilter && !documents?.length}
          value={searchFilter}
          onValueChange={setSearchFilter}
        />
        <DocumentsCreate
          organizationId={organizationId}
          onSuccess={(id) => push(`${base}/documents/${id}` as Route)}
        >
          <Button
            variant="outline"
            className="min-w-50"
          >
            <PlusIcon />
            Create Document
          </Button>
        </DocumentsCreate>
      </section>
      {!documents ? (
        <GenericLoader />
      ) : documents.length === 0 && !searchFilter ? (
        <EmptySection
          icon={FileTextIcon}
          title="No Documents Available"
          description="There are currently no documents available."
        >
          <DocumentsCreate
            organizationId={organizationId}
            onSuccess={(id) => push(`${base}/documents/${id}` as Route)}
          >
            <Button className="min-w-50">
              <PlusIcon />
              Create Document
            </Button>
          </DocumentsCreate>
        </EmptySection>
      ) : documents.length === 0 ? (
        <EmptySection
          icon={FileTextIcon}
          title="No Documents Found"
          description="No documents match your search criteria."
        />
      ) : (
        <DocumentsTable
          documents={documents}
          hasMore={hasMore}
          loadMore={loadMore}
          sort={sort}
          onSort={searchFilter ? undefined : setSort}
        />
      )}
    </InsetSection>
  );
}
