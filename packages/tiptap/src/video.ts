import { Node, createAtomBlockMarkdownSpec } from '@tiptap/core';

import { sourceAttribute } from '@workspace/tiptap/utils/source-attribute';

// Similar to Images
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
  }
});
