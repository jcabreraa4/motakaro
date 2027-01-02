import { HeadphonesIcon } from 'lucide-react';

import { RenderPoster } from '@workspace/render/components/render-poster';
import { AudioPlayer } from '@workspace/ui/components/custom/audio-player';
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
        <AudioPlayer
          src={src}
          className="rounded-none border-0 border-t"
        />
      </div>
    </div>
  );
}
