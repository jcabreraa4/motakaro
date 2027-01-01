import { ResizableNodeView } from '@tiptap/core';
import { ReactRenderer } from '@tiptap/react';

import { extensions } from '@workspace/tiptap/extensions';
import { Video } from '@workspace/tiptap/video';
import { VideoPlayer } from '@workspace/ui/components/custom/video-player';

// As Wide as Its Node
function EditorVideo({ src }: { src: string }) {
  return <VideoPlayer src={src} />;
}

const EditableVideo = Video.extend({
  addNodeView() {
    return ({ node, editor, getPos }) => {
      const player = new ReactRenderer(EditorVideo, { editor, props: { src: node.attrs.src } });

      const view = new ResizableNodeView({
        node,
        editor,
        getPos,
        element: player.element,
        options: { min: { width: 160 }, preserveAspectRatio: true },
        onResize: () => (player.element.style.height = 'auto'),
        onCommit: (width) => editor.chain().setNodeSelection(getPos()!).updateAttributes('video', { width }).run(),
        onUpdate: ({ attrs }) => {
          if (attrs.src !== node.attrs.src) return false;
          player.element.style.width = attrs.width ? `${attrs.width}px` : '';
          view.dom.style.textAlign = attrs.textAlign ?? '';
          return true;
        }
      });
      view.dom.style.textAlign = node.attrs.textAlign ?? '';

      return {
        dom: view.dom,
        update: view.update.bind(view),
        ignoreMutation: () => true, // Changed by React
        stopEvent: ({ type, target }) => type.startsWith('key') || Boolean((target as Element).closest('[data-slot="video-controls"]')),
        destroy() {
          view.destroy();
          player.destroy();
        }
      };
    };
  }
});

// With Their React Views
export const editorExtensions = extensions.map((extension) => (extension === Video ? EditableVideo : extension));
