import { type JSONContent, getSchema } from '@tiptap/core';
import { MarkdownManager } from '@tiptap/markdown';
import type { Node, Schema } from '@tiptap/pm/model';

import { extensions } from '@workspace/tiptap/extensions';

export const schema: Schema = getSchema(extensions);

const manager = new MarkdownManager({ extensions });

export interface TextBlock {
  id: string; // Changes With the Content, so It Is Never the Wrong One
  text: string;
}

function hashNode(node: JSONContent) {
  let hash = 0;
  for (const char of JSON.stringify(node)) hash = (Math.imul(hash, 31) + char.codePointAt(0)!) >>> 0;
  return hash.toString(36);
}

// Paragraphs, Titles, Lists, Tables and Files of a Text
export function toBlocks(content: JSONContent): TextBlock[] {
  const counts = new Map<string, number>();

  return (content.content ?? []).map((node) => {
    const hash = hashNode(node);
    const count = (counts.get(hash) ?? 0) + 1;
    counts.set(hash, count);
    return { id: count > 1 ? `${hash}-${count}` : hash, text: manager.serialize({ type: 'doc', content: [node] }).trim() };
  });
}

export function fromMarkdown(markdown: string): Node[] {
  const { content = [] } = manager.parse(markdown);
  const nodes = content.map((node) => schema.nodeFromJSON(node));
  nodes.forEach((node) => node.check());
  return nodes;
}
