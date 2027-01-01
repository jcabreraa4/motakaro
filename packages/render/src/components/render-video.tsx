import { useState } from 'react';

import { RenderLoader } from '@workspace/render/components/render-loader';
import { VideoPlayer } from '@workspace/ui/components/custom/video-player';
import { cn } from '@workspace/ui/lib/utils';

interface RenderVideoProps {
  src: string;
  fill?: boolean;
  className?: string;
  onError?: () => void;
}

export function RenderVideo({ src, fill, className, onError }: RenderVideoProps) {
  const [loading, setLoading] = useState(true);

  // Fill Container
  if (fill) {
    return (
      <>
        {loading && <RenderLoader />}
        <video
          src={src}
          preload="metadata"
          className={cn('object-cover', className)}
          onLoadedData={() => setLoading(false)}
          onError={onError}
        />
      </>
    );
  }

  // Expand Contained
  return (
    <>
      {loading && <RenderLoader />}
      <div className="@container-size relative flex h-full w-full items-center justify-center">
        <VideoPlayer
          src={src}
          className={cn('max-h-full w-full max-w-full', className)}
          onLoadedData={() => setLoading(false)}
          onError={onError}
        />
      </div>
    </>
  );
}
