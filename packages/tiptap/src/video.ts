import { Node, ResizableNodeView, createAtomBlockMarkdownSpec } from '@tiptap/core';

import { sourceAttribute } from '@workspace/tiptap/utils/source-attribute';

// Videos Work as the Images: Drag, Resize and Align
export const Video = Node.create({
  name: 'video',
  group: 'block',
  atom: true,
  draggable: true,

  addAttributes() {
    return { src: sourceAttribute, width: { default: null, parseHTML: (element) => Number(element.getAttribute('width')) || null } };
  },

  // Written as :::video {src="…"} :::
  ...createAtomBlockMarkdownSpec({ nodeName: 'video', requiredAttributes: ['src'], allowedAttributes: ['src'] }),

  parseHTML() {
    return [{ tag: 'video[src]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['video', { controls: true, preload: 'metadata', ...HTMLAttributes }];
  },

  addNodeView() {
    return ({ node, editor, getPos }) => {
      const video = document.createElement('video');
      video.src = node.attrs.src;
      video.controls = true;
      video.preload = 'metadata';

      const view = new ResizableNodeView({
        node,
        editor,
        getPos,
        element: video,
        options: { min: { width: 160 }, preserveAspectRatio: true },
        onResize: () => (video.style.height = 'auto'),
        onCommit: (width) => editor.chain().setNodeSelection(getPos()!).updateAttributes('video', { width }).run(),
        onUpdate: ({ attrs }) => {
          if (attrs.src !== node.attrs.src) return false;
          video.style.width = attrs.width ? `${attrs.width}px` : '';
          view.dom.style.textAlign = attrs.textAlign ?? '';
          return true;
        }
      });
      view.dom.style.textAlign = node.attrs.textAlign ?? '';
      return view;
    };
  }
});
