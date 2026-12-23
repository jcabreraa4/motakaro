'use client';

import type { Route } from 'next';
import { useEffect } from 'react';

import { useAuth } from '@clerk/nextjs';
import { FastLink } from '@fast-link/next';
import { Preloaded, usePreloadedQuery } from 'convex/react';
import { ImageIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { InsetSection } from '@workspace/layout/components/inset-section';
import { useHeader } from '@workspace/layout/hooks/use-header';
import { Button } from '@workspace/ui/components/button';
import { EmptySection } from '@workspace/ui/components/custom/empty-section';
import { GenericLoader } from '@workspace/ui/components/custom/generic-loader';

import { MultimediaRender } from '@/components/multimedia/multimedia-render';
import { MultimediaToolbar } from '@/components/multimedia/multimedia-toolbar';
import { useLocation } from '@/hooks/use-location';
import { useOrganizations } from '@/hooks/use-organizations';

interface MultimediaPageProps {
  preloaded: Preloaded<typeof api.multimedia.get>;
}

export function MultimediaPage({ preloaded }: MultimediaPageProps) {
  const { isLoaded } = useAuth();
  if (!isLoaded) return <GenericLoader />;
  return <MultimediaLoaded preloaded={preloaded} />;
}

function MultimediaLoaded({ preloaded }: MultimediaPageProps) {
  const { base } = useLocation();
  const { organizationId } = useOrganizations();
  const { setBreadcrumbs } = useHeader();

  const record = usePreloadedQuery(preloaded);

  // Hide Records From Other Organizations
  const file = record?.organizationId === organizationId ? record : null;

  useEffect(() => {
    if (file) setBreadcrumbs([{ text: file.name || 'Untitled File' }]);
    else setBreadcrumbs([{ text: '404 Not Found' }]);
    return () => setBreadcrumbs([]);
  }, [file, setBreadcrumbs]);

  if (!file) {
    return (
      <InsetSection>
        <EmptySection
          icon={ImageIcon}
          title="404 Not Found"
          description="The file record could not be found."
        >
          <FastLink href={`${base}/multimedia` as Route}>
            <Button>
              <ImageIcon />
              Check Multimedia
            </Button>
          </FastLink>
        </EmptySection>
      </InsetSection>
    );
  }

  return (
    <InsetSection className="flex flex-col gap-3 md:gap-5">
      <MultimediaToolbar file={file} />
      <MultimediaRender file={file} />
    </InsetSection>
  );
}
