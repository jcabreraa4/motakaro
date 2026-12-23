'use client';

import type { Route } from 'next';
import { useEffect } from 'react';

import { useAuth } from '@clerk/nextjs';
import { FastLink } from '@fast-link/next';
import { Preloaded, usePreloadedQuery } from 'convex/react';
import { FileTextIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { InsetSection } from '@workspace/layout/components/inset-section';
import { useHeader } from '@workspace/layout/hooks/use-header';
import { Button } from '@workspace/ui/components/button';
import { EmptySection } from '@workspace/ui/components/custom/empty-section';
import { GenericLoader } from '@workspace/ui/components/custom/generic-loader';

import { DocumentsEditor } from '@/components/documents/documents-editor';
import { DocumentsToolbar } from '@/components/documents/documents-toolbar';
import { useLocation } from '@/hooks/use-location';
import { useOrganizations } from '@/hooks/use-organizations';

interface DocumentsPageProps {
  preloaded: Preloaded<typeof api.documents.get>;
}

export function DocumentsPage({ preloaded }: DocumentsPageProps) {
  const { isLoaded } = useAuth();
  if (!isLoaded) return <GenericLoader />;
  return <DocumentsPageLoaded preloaded={preloaded} />;
}

function DocumentsPageLoaded({ preloaded }: DocumentsPageProps) {
  const { base } = useLocation();
  const { organizationId } = useOrganizations();
  const { setBreadcrumbs } = useHeader();

  const record = usePreloadedQuery(preloaded);

  // Hide Records From Other Organizations
  const document = record?.organizationId === organizationId ? record : null;

  useEffect(() => {
    if (document) setBreadcrumbs([{ text: document.name || 'Untitled Document' }]);
    else setBreadcrumbs([{ text: '404 Not Found' }]);
    return () => setBreadcrumbs([]);
  }, [document, setBreadcrumbs]);

  if (!document) {
    return (
      <InsetSection>
        <EmptySection
          icon={FileTextIcon}
          title="404 Not Found"
          description="The document record could not be found."
        >
          <FastLink href={`${base}/documents` as Route}>
            <Button>
              <FileTextIcon />
              Check Documents
            </Button>
          </FastLink>
        </EmptySection>
      </InsetSection>
    );
  }

  return (
    <InsetSection className="flex flex-col gap-3 md:gap-5">
      <DocumentsToolbar document={document} />
      <DocumentsEditor document={document} />
    </InsetSection>
  );
}
