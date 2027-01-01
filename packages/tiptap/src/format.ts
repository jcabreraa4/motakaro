import type { AnyExtension, JSONContent } from '@tiptap/core';
import { MarkdownManager } from '@tiptap/markdown';
import { StarterKit } from '@tiptap/starter-kit';

// Text That Is Stored
export interface RichFormat {
  extensions: AnyExtension[];
  parse: (text: string) => JSONContent;
  serialize: (content: JSONContent) => string;
}

const extensions = [StarterKit.configure({ link: { openOnClick: false, defaultProtocol: 'https' } })];

const manager = new MarkdownManager({ extensions });

// Read by the Agents
export const markdownFormat: RichFormat = {
  extensions,
  parse: (text) => manager.parse(text),
  serialize: (content) => manager.serialize(content).replaceAll('&amp;', '&').trim()
};
