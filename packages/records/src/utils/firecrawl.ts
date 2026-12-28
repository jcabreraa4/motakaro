import { z } from 'zod';

const maxLength = 50_000; // Same as the Pages That Open by Themselves

const result = z.object({
  data: z.object({ markdown: z.string().min(1) })
});

// Each Page Costs Credits, and the Ones of LinkedIn up to Ten Times More
export async function scrapePage(key: string, url: string, signal: AbortSignal) {
  const response = await fetch('https://api.firecrawl.dev/v2/scrape', {
    method: 'POST',
    headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
    body: JSON.stringify({ url, formats: ['markdown'], timeout: 30_000 }),
    signal
  });
  const body = await response.text();
  if (!response.ok) return console.error('Page not scraped', response.status, body);

  // Return Page
  const { markdown } = result.parse(JSON.parse(body)).data;
  return { content: markdown.slice(0, maxLength), contentType: 'text/markdown', truncated: markdown.length > maxLength, url };
}
