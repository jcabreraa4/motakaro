import type { JSONContent } from '@tiptap/core';
import { Fragment, type Node } from '@tiptap/pm/model';
import { Selection } from '@tiptap/pm/state';
import { Step, Transform } from '@tiptap/pm/transform';
import { ConvexError, v } from 'convex/values';

import { type TextBlock, fromMarkdown, schema, toBlocks } from '@workspace/tiptap/markdown';

import { components } from './_generated/api';
import type { Doc, Id } from './_generated/dataModel';
import { type MutationCtx, type QueryCtx, query } from './_generated/server';
import { agentDuration, saveCursor } from './cursors';
import { mutation } from './functions';
import { saveContent, verifyAccess } from './prosemirror';

const { lib } = components.prosemirrorSync;

const emptyParagraph = schema.node('paragraph');

// Texts of the Documents and the Resources
async function findRecord(ctx: QueryCtx | MutationCtx, id: string): Promise<Doc<'documents'> | Doc<'resources'>> {
  await verifyAccess(ctx, id);

  const recordId = ctx.db.normalizeId('documents', id) ?? ctx.db.normalizeId('resources', id);
  const record = recordId && (await ctx.db.get(recordId as Id<'documents'>));
  if (!record) throw new ConvexError('Document not found');
  return record;
}

// Includes What Someone Is Writing Right Now
async function loadText(ctx: QueryCtx | MutationCtx, id: string) {
  const snapshot = await ctx.runQuery(lib.getSnapshot, { id });
  if (snapshot.content === null) return null; // Never Opened

  const { steps, version } = await ctx.runQuery(lib.getSteps, { id, version: snapshot.version });
  const transform = new Transform(schema.nodeFromJSON(JSON.parse(snapshot.content)));
  for (const step of steps) transform.step(Step.fromJSON(schema, JSON.parse(step)));
  return { doc: transform.doc, version };
}

function parseMarkdown(markdown: string) {
  try {
    return fromMarkdown(markdown);
  } catch {
    throw new ConvexError('Text not valid. Images and videos go in their own paragraph.');
  }
}

function findBlock(blocks: TextBlock[], id: string) {
  const index = blocks.findIndex((block) => block.id === id);
  if (index === -1) throw new ConvexError('The text changed, so read it again.');
  return index;
}

// Blocks Replaced by the New Ones
function findRange(doc: Node, { before, from, to }: { before?: string; from?: string; to?: string }) {
  const blocks = toBlocks(doc.toJSON() as JSONContent);
  if (from) return { start: findBlock(blocks, from), end: findBlock(blocks, to ?? from) + 1 };
  if (before) return { start: findBlock(blocks, before), end: findBlock(blocks, before) };

  // The Editor Starts With an Empty Paragraph
  const isEmpty = doc.childCount === 1 && doc.firstChild!.isTextblock && !doc.firstChild!.childCount;
  return { start: isEmpty ? 0 : doc.childCount, end: doc.childCount };
}

function findPosition(doc: Node, index: number) {
  return doc.children.slice(0, index).reduce((size, node) => size + node.nodeSize, 0);
}

export const read = query({
  args: {
    id: v.string()
  },
  handler: async (ctx, args) => {
    // Verify Access
    await findRecord(ctx, args.id);

    // Return Blocks
    const text = await loadText(ctx, args.id);
    return text ? toBlocks(text.doc.toJSON() as JSONContent) : [];
  }
});

// Goes at the End Unless a Place Is Given, and an Empty Text Removes the Range
export const write = mutation({
  args: {
    id: v.string(),
    markdown: v.string(),
    before: v.optional(v.string()),
    from: v.optional(v.string()),
    to: v.optional(v.string())
  },
  handler: async (ctx, args) => {
    // Verify Access
    const record = await findRecord(ctx, args.id);

    // Create Text
    const nodes = parseMarkdown(args.markdown);
    const text = await loadText(ctx, args.id);
    if (!text) {
      const content = JSON.stringify(schema.node('doc', null, nodes.length ? nodes : [emptyParagraph]).toJSON());
      await ctx.runMutation(lib.submitSnapshot, { id: args.id, version: 1, content });
      await saveContent(ctx, record, content);
      return;
    }

    // Change Text
    const { doc, version } = text;
    const { start, end } = findRange(doc, args);
    if (end < start) throw new ConvexError('The range is upside down.');
    const isEverything = start === 0 && end === doc.childCount;
    const content = nodes.length || !isEverything ? nodes : [emptyParagraph];
    const position = findPosition(doc, start);
    const transform = new Transform(doc).replaceWith(position, findPosition(doc, end), content);
    if (!transform.docChanged) return;

    // Send Changes to the Open Editors
    const steps = transform.steps.map((step) => JSON.stringify(step.toJSON()));
    await ctx.runMutation(lib.submitSteps, { id: args.id, version, clientId: 'agent', steps });

    // Show What the Agent Wrote
    const { head } = Selection.near(transform.doc.resolve(position + Fragment.from(content).size), -1);
    await saveCursor(ctx, { target: record._id, sessionId: 'agent', name: 'Agent', anchor: Math.min(position, head), head, version: version + steps.length }, agentDuration);

    // Save Text
    const snapshot = JSON.stringify(transform.doc.toJSON());
    await ctx.runMutation(lib.submitSnapshot, { id: args.id, version: version + steps.length, content: snapshot, pruneSnapshots: true });
    await saveContent(ctx, record, snapshot);
  }
});
