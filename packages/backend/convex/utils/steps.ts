import { FirecrawlClient } from '@firecrawl/firecrawl-convex';
import { createOpenRouter } from '@openrouter/ai-sdk-provider';
import { type FilePart, Output, generateText } from 'ai';
import { ConvexError, type Infer, v } from 'convex/values';
import type { z } from 'zod';

import { api, components } from '../_generated/api';
import type { Id } from '../_generated/dataModel';
import type { ActionCtx } from '../_generated/server';
import { env } from '../env';
import type { MediaFile } from '../schema';
import { getReadError } from './uploads';

// Combined by Workflows

const maxLength = 30_000; // Enough for Home Pages

const firecrawl = new FirecrawlClient(components.firecrawl);

const openrouter = createOpenRouter({ apiKey: env.OPENROUTER_API_KEY });

// One for Each Content
const models = {
  text: openrouter('deepseek/deepseek-v4.1-flash-1214'),
  files: openrouter('anthropic/claude-haiku-5.5') // Images and PDFs
};

export async function readPage(ctx: ActionCtx, website: string) {
  const url = /^https?:\/\//i.test(website) ? website : `https://${website}`;
  const page = await firecrawl.scrape(ctx, url, { formats: ['markdown'], onlyMainContent: true }).catch((error: unknown) => console.error('Page not read', url, error));
  if (!page?.markdown) throw new ConvexError('Website not available.');
  const { title, description } = page.metadata ?? {}; // For Pages Without Text
  return [title, description, page.markdown].filter(Boolean).join('\n\n').slice(0, maxLength);
}

// From the Library or the Device
export const fileSource = v.union(v.object({ id: v.id('multimedia') }), v.object({ type: v.string(), data: v.bytes() }));

async function openFile(ctx: ActionCtx, id: Id<'multimedia'>) {
  const file: MediaFile | null = await ctx.runQuery(api.multimedia.get, { id }); // Only for Admins
  if (!file) throw new ConvexError('File not found.');
  const error = getReadError(file);
  if (error) throw new ConvexError(error);
  const response = await fetch(file.url);
  if (!response.ok) throw new Error(`File not downloaded: ${response.status}`);
  return { type: file.type, data: await response.arrayBuffer() };
}

export async function readFile(ctx: ActionCtx, source: Infer<typeof fileSource>): Promise<FilePart[]> {
  const { type, data } = 'id' in source ? await openFile(ctx, source.id) : source;
  const error = getReadError({ type, size: data.byteLength });
  if (error) throw new ConvexError(error);
  return [{ type: 'file', mediaType: type, data }];
}

// Answers with the Schema
export async function askModel<Schema extends z.ZodType>(schema: Schema, instructions: string, content: string | FilePart[]): Promise<z.infer<Schema>> {
  const model = typeof content === 'string' ? models.text : models.files;
  const { output } = await generateText({ model, instructions, messages: [{ role: 'user', content }], output: Output.object({ schema }) });
  return output as z.infer<Schema>;
}
