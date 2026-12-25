'use client';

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

interface MultimediaPageProps {
  preloaded: Preloaded<typeof api.multimedia.clientGet>;
}

export function MultimediaPage({ preloaded }: MultimediaPageProps) {
  const { isLoaded } = useAuth();
  if (!isLoaded) return <GenericLoader />;
  return <MultimediaLoaded preloaded={preloaded} />;
}

function MultimediaLoaded({ preloaded }: MultimediaPageProps) {
  const { setBreadcrumbs } = useHeader();

  const file = usePreloadedQuery(preloaded);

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
          <FastLink href="/multimedia">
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
    <InsetSection className="flex flex-col gap-3 md:gap-4">
      <MultimediaToolbar file={file} />
      <MultimediaRender file={file} />
    </InsetSection>
  );
}
