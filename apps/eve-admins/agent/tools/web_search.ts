import { createOpenRouter } from '@openrouter/ai-sdk-provider';
import { generateText } from 'ai';
import { defineTool } from 'eve/tools';
import { z } from 'zod';

import { env } from '@/env';

const openrouter = createOpenRouter();

export default defineTool({
  description: 'Search the web. Returns the title, link and an extract of the best pages, so open them with web_fetch only when the extract is not enough.',
  inputSchema: z.object({
    query: z.string().describe('What to search, in the language of the pages you need')
  }),
  label: {
    start: ({ query }) => `Search ${query}`
  },
  async execute({ query }, ctx) {
    // Only the Pages Matter
    const { sources } = await generateText({
      model: openrouter(env.OPENROUTER_MODEL, { plugins: [{ id: 'web', max_results: 5 }] }),
      prompt: query,
      maxOutputTokens: 16,
      abortSignal: ctx.abortSignal
    }).catch((error: unknown) => {
      console.error('Search failed', error);
      throw new Error('Search not available'); // The Reason Is Internal
    });

    // Return Pages
    return {
      results: sources.filter((source) => source.sourceType === 'url').map(({ title, url, providerMetadata }) => ({ title: title || url, url, extract: String(providerMetadata?.openrouter?.content ?? '') }))
    };
  }
});
