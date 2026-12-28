'use client';

import type { Preloaded } from 'convex/react';
import { FileTextIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { DocumentsEditor } from '@workspace/documents/components/documents-editor';
import { InsetSection } from '@workspace/layout/components/inset-section';
import { RecordPage } from '@workspace/layout/components/record-page';

import { DocumentsToolbar } from '@/components/documents/documents-toolbar';
import { useLocation } from '@/hooks/use-location';
import { useOrganizations } from '@/hooks/use-organizations';

interface DocumentsPageProps {
  preloaded: Preloaded<typeof api.documents.get>;
}

export function DocumentsPage({ preloaded }: DocumentsPageProps) {
  const { base } = useLocation();
  const { organizationId } = useOrganizations();

  return (
    <RecordPage
      preloaded={preloaded}
      icon={FileTextIcon}
      noun="Document"
      title="Documents"
      path={`${base}/documents`}
      getName={(document) => document.name}
      canOpen={(document) => document.organizationId === organizationId} // Hide Records From Other Organizations
    >
      {(document) => (
        <InsetSection className="flex flex-col gap-3 md:gap-4">
          <DocumentsToolbar document={document} />
          <DocumentsEditor id={document._id} />
        </InsetSection>
      )}
    </RecordPage>
  );
}
