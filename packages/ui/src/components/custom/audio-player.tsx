'use client';

import { useRef } from 'react';

import { PlayerMedia } from '@workspace/ui/components/custom/player-media';
import { useMedia } from '@workspace/ui/hooks/use-media';
import { cn } from '@workspace/ui/lib/utils';

interface AudioPlayerProps {
  src: string;
  name?: string;
  className?: string;
}

// Looks Like the Video Player
export function AudioPlayer({ src, name, className }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const media = useMedia(audioRef);

  return (
    <div
      role="group"
      aria-label={name}
      className={cn('@container flex w-full items-center gap-1 rounded-lg border bg-background p-1', className)}
    >
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
      />
      <PlayerMedia
        mediaRef={audioRef}
        media={media}
      />
    </div>
  );
}
