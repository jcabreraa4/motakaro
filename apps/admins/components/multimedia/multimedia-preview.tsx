import dynamic from 'next/dynamic';
import { useState } from 'react';

import { FileIcon } from 'lucide-react';

import { RenderAudio } from '@workspace/render/components/render-audio';
import { RenderImage } from '@workspace/render/components/render-image';
import { RenderPoster } from '@workspace/render/components/render-poster';
import { RenderVideo } from '@workspace/render/components/render-video';
import { extractType } from '@workspace/render/utils/extract-type';
import { cn } from '@workspace/ui/lib/utils';

const RenderPdf = dynamic(() => import('@workspace/render/components/render-pdf').then((m) => m.RenderPdf), { ssr: false });

interface MultimediaPreviewProps {
  src: string;
  type: string;
  className?: string;
}

export function MultimediaPreview({ src, type, className }: MultimediaPreviewProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const fileType = failedSrc === src ? 'other' : extractType(type);

  return (
    <div className={cn('relative aspect-video overflow-hidden rounded-md border select-none', className)}>
      {fileType === 'image' ? (
        <RenderImage
          fill
          src={src}
          onError={() => setFailedSrc(src)}
        />
      ) : fileType === 'video' ? (
        <RenderVideo
          fill
          src={src}
          onError={() => setFailedSrc(src)}
        />
      ) : fileType === 'audio' ? (
        <RenderAudio
          fill
          src={src}
        />
      ) : fileType === 'pdf' ? (
        <RenderPdf
          fill
          src={src}
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <RenderPoster
          icon={FileIcon}
          text="No Preview"
        />
      )}
    </div>
  );
}
