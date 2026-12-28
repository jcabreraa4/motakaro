import { FirecrawlClient } from '@firecrawl/firecrawl-convex';
import { createOpenRouter } from '@openrouter/ai-sdk-provider';
import { Output, generateText } from 'ai';
import { ConvexError } from 'convex/values';
import type { z } from 'zod';

import { components } from './_generated/api';
import type { ActionCtx } from './_generated/server';
import { env } from './env';

// Steps That the Workflows Combine

const maxLength = 30_000; // Enough for Any Home Page

const firecrawl = new FirecrawlClient(components.firecrawl);

const openrouter = createOpenRouter({ apiKey: env.OPENROUTER_API_KEY });
const model = openrouter('deepseek/deepseek-v4.1-flash-1214');

export async function readPage(ctx: ActionCtx, website: string) {
  const url = /^https?:\/\//i.test(website) ? website : `https://${website}`;
  const page = await firecrawl.scrape(ctx, url, { formats: ['markdown'], onlyMainContent: true }).catch((error: unknown) => console.error('Page not read', url, error));
  if (!page?.markdown) throw new ConvexError('Website not available.');
  const { title, description } = page.metadata ?? {}; // Some Home Pages Have Almost No Text
  return [title, description, page.markdown].filter(Boolean).join('\n\n').slice(0, maxLength);
}

// The Answer Always Has the Fields of the Schema
export async function askModel<Schema extends z.ZodType>(schema: Schema, instructions: string, prompt: string): Promise<z.infer<Schema>> {
  const { output } = await generateText({ model, instructions, prompt, output: Output.object({ schema }) });
  return output as z.infer<Schema>;
}
