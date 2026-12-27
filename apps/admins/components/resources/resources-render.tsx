import { TriangleAlertIcon } from 'lucide-react';

import { RenderPoster } from '@workspace/render/components/render-poster';

export function ResourcesRender({ embed }: { embed: string }) {
  return (
    <div className="mx-auto mb-4 w-full xl:max-w-204">
      {embed.startsWith('http') ? (
        <iframe
          src={embed}
          allowFullScreen
          title="Media Player"
          className="aspect-video w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        />
      ) : (
        <RenderPoster
          icon={TriangleAlertIcon}
          text="Invalid Video Embed"
          className="aspect-video border"
        />
      )}
    </div>
  );
}
