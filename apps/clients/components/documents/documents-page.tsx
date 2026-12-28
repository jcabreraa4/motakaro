'use client';

import type { Preloaded } from 'convex/react';
import { FileTextIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { DocumentsEditor } from '@workspace/documents/components/documents-editor';
import { InsetSection } from '@workspace/layout/components/inset-section';
import { RecordPage } from '@workspace/layout/components/record-page';

import { DocumentsToolbar } from '@/components/documents/documents-toolbar';

interface DocumentsPageProps {
  preloaded: Preloaded<typeof api.documents.clientGet>;
}

export function DocumentsPage({ preloaded }: DocumentsPageProps) {
  return (
    <RecordPage
      preloaded={preloaded}
      icon={FileTextIcon}
      noun="Document"
      title="Documents"
      path="/documents"
      getName={(document) => document.name}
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
