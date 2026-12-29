import dynamic from 'next/dynamic';
import { useState } from 'react';

import { DownloadIcon, FileIcon } from 'lucide-react';

import type { ClientMediaFile } from '@workspace/backend/schema';
import { RenderAudio } from '@workspace/render/components/render-audio';
import { RenderImage } from '@workspace/render/components/render-image';
import { RenderVideo } from '@workspace/render/components/render-video';
import { extractType } from '@workspace/render/utils/extract-type';
import { Button } from '@workspace/ui/components/button';
import { EmptySection } from '@workspace/ui/components/custom/empty-section';

const RenderPdf = dynamic(() => import('@workspace/render/components/render-pdf').then((m) => m.RenderPdf), { ssr: false });

interface MultimediaRenderProps {
  file: ClientMediaFile;
  onDownload: () => void;
}

export function MultimediaRender({ file, onDownload }: MultimediaRenderProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const type = failedUrl === file.url ? 'other' : extractType(file.type);

  return (
    <section className="relative h-full w-full overflow-y-auto">
      {type === 'image' ? (
        <RenderImage
          src={file.url}
          onError={() => setFailedUrl(file.url)}
        />
      ) : type === 'video' ? (
        <RenderVideo
          controls
          src={file.url}
          onError={() => setFailedUrl(file.url)}
        />
      ) : type === 'audio' ? (
        <RenderAudio src={file.url} />
      ) : type === 'pdf' ? (
        <RenderPdf
          src={file.url}
          onError={() => setFailedUrl(file.url)}
        />
      ) : (
        <EmptySection
          icon={FileIcon}
          title="No Preview Available"
          description="Download the file to open it."
        >
          <Button onClick={onDownload}>
            <DownloadIcon />
            Download File
          </Button>
        </EmptySection>
      )}
    </section>
  );
}
