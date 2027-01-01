import type { JSONContent } from '@tiptap/core';
import { renderToReactElement } from '@tiptap/static-renderer/pm/react';

import { extensions } from '@workspace/tiptap/extensions';
import { VideoPlayer } from '@workspace/ui/components/custom/video-player';

// Text Without the Editor
export function TiptapContent({ content }: { content: string }) {
  return (
    <div className="tiptap [&>:first-child]:mt-0">
      {renderToReactElement({
        extensions,
        content: JSON.parse(content) as JSONContent,
        options: {
          nodeMapping: {
            video: ({ node: { attrs } }) => (
              <VideoPlayer
                src={attrs.src}
                style={{ width: attrs.width, textAlign: attrs.textAlign }}
                className="w-fit"
              />
            )
          }
        }
      })}
    </div>
  );
}
