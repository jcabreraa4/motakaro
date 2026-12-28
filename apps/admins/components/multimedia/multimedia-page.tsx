'use client';

import type { Preloaded } from 'convex/react';
import { ImageIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { InsetSection } from '@workspace/layout/components/inset-section';
import { RecordPage } from '@workspace/layout/components/record-page';
import { MultimediaRender } from '@workspace/multimedia/components/multimedia-render';

import { MultimediaToolbar } from '@/components/multimedia/multimedia-toolbar';
import { useDownload } from '@/hooks/use-download';
import { useLocation } from '@/hooks/use-location';
import { useOrganizations } from '@/hooks/use-organizations';

interface MultimediaPageProps {
  preloaded: Preloaded<typeof api.multimedia.get>;
}

export function MultimediaPage({ preloaded }: MultimediaPageProps) {
  const { base } = useLocation();
  const { organizationId } = useOrganizations();
  const downloadFile = useDownload();

  return (
    <RecordPage
      preloaded={preloaded}
      icon={ImageIcon}
      noun="File"
      title="Multimedia"
      path={`${base}/multimedia`}
      getName={(file) => file.name}
      canOpen={(file) => file.organizationId === organizationId} // Hide Records From Other Organizations
    >
      {(file) => (
        <InsetSection className="flex flex-col gap-3 md:gap-4">
          <MultimediaToolbar file={file} />
          <MultimediaRender
            file={file}
            onDownload={() => downloadFile(file._id)}
          />
        </InsetSection>
      )}
    </RecordPage>
  );
}
