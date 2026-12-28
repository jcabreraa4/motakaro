'use client';

import type { Preloaded } from 'convex/react';
import { NewspaperIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { DocumentsEditor } from '@workspace/documents/components/documents-editor';
import { InsetSection } from '@workspace/layout/components/inset-section';
import { RecordPage } from '@workspace/layout/components/record-page';

import { ResourcesToolbar } from '@/components/resources/resources-toolbar';

interface ResourcesPageProps {
  preloaded: Preloaded<typeof api.resources.get>;
}

export function ResourcesPage({ preloaded }: ResourcesPageProps) {
  return (
    <RecordPage
      preloaded={preloaded}
      icon={NewspaperIcon}
      noun="Resource"
      title="Resources"
      path="/motakaro/resources"
      getName={(resource) => resource.name}
    >
      {(resource) => (
        <InsetSection className="flex flex-col gap-3 md:gap-4">
          <ResourcesToolbar resource={resource} />
          <DocumentsEditor id={resource._id} />
        </InsetSection>
      )}
    </RecordPage>
  );
}
