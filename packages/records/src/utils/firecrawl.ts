import { z } from 'zod';

const maxLength = 50_000; // Same as Direct Pages

const result = z.object({
  data: z.object({ markdown: z.string().min(1) })
});

// Pages Cost Credits
export async function scrapePage(key: string, url: string, signal: AbortSignal) {
  const response = await fetch('https://api.firecrawl.dev/v2/scrape', {
    method: 'POST',
    headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
    body: JSON.stringify({ url, formats: ['markdown'], timeout: 30_000 }),
    signal
  });
  const body = await response.text();

  // Some Errors Are a 200
  const page = result.safeParse(response.ok && JSON.parse(body));
  if (!page.success) return console.error('Page not scraped', response.status, body);

  // Return Page
  const { markdown } = page.data.data;
  return { content: markdown.slice(0, maxLength), contentType: 'text/markdown', truncated: markdown.length > maxLength, url };
}
