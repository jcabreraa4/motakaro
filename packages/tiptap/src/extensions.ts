import type { MarkdownParseHelpers, MarkdownToken } from '@tiptap/core';
import { Highlight } from '@tiptap/extension-highlight';
import { Link } from '@tiptap/extension-link';
import { TaskItem, TaskList } from '@tiptap/extension-list';
import { TableKit } from '@tiptap/extension-table';
import { TextAlign } from '@tiptap/extension-text-align';
import { TextStyleKit } from '@tiptap/extension-text-style';
import { StarterKit } from '@tiptap/starter-kit';
import ImageResize from 'tiptap-extension-resize-image';

import { sourceAttribute } from '@workspace/tiptap/utils/source-attribute';
import { Video } from '@workspace/tiptap/video';

type Style = Record<string, string | null>;

const Image = ImageResize.extend({
  markdownTokenName: 'image',
  parseMarkdown: ({ href, text }: MarkdownToken, { createNode }: MarkdownParseHelpers) => createNode('imageResize', { src: href, alt: text }),

  addAttributes() {
    const attributes: Record<string, object> = this.parent?.() ?? {};
    return {
      ...attributes,
      src: sourceAttribute,
      // Styles Also Apply Without the Editor, as in the Landing
      containerStyle: { ...attributes.containerStyle, renderHTML: ({ containerStyle: style }: Style) => ({ containerstyle: style, style }) },
      wrapperStyle: { ...attributes.wrapperStyle, renderHTML: ({ wrapperStyle }: Style) => ({ wrapperstyle: wrapperStyle }) }
    };
  }
});

export const extensions = [StarterKit.configure({ link: false }), TextStyleKit, Image, Video, TaskList, TaskItem.configure({ nested: true }), TableKit.configure({ table: { resizable: true } }), Highlight.configure({ multicolor: true }), Link.configure({ openOnClick: true, autolink: true, defaultProtocol: 'https' }), TextAlign.configure({ types: ['heading', 'paragraph', 'video'], alignments: ['left', 'center', 'right', 'justify'] })];
