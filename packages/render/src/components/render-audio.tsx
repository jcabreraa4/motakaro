import { HeadphonesIcon } from 'lucide-react';

import { RenderPoster } from '@workspace/render/components/render-poster';
import { cn } from '@workspace/ui/lib/utils';

interface RenderAudioProps {
  src: string;
  fill?: boolean;
  className?: string;
}

export function RenderAudio({ src, fill, className }: RenderAudioProps) {
  // Fill Container
  if (fill) {
    return (
      <RenderPoster
        icon={HeadphonesIcon}
        text="Audio File"
        className={className}
      />
    );
  }

  // Expand Contained
  return (
    <div className="flex h-full w-full items-center justify-center">
      <div className={cn('w-full max-w-xl overflow-hidden rounded-md border', className)}>
        <RenderPoster
          icon={HeadphonesIcon}
          text="Audio File"
          className="h-48"
        />
        <audio
          controls
          src={src}
          preload="metadata"
          className="w-full"
        />
      </div>
    </div>
  );
}
