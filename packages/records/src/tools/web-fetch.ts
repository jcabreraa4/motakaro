import { defineTool } from 'eve/tools';
import { type WebFetchToolOutput, webFetch } from 'eve/tools/web_fetch';

import { scrapePage } from '@workspace/records/utils/firecrawl';

// Pages That Do Not Exist Are Not Tried Again
const isBlocked = (content: string) => /^Request failed with status code: (?!404|410)/.test(content);

export function fetchPage(firecrawlKey: string) {
  return defineTool({
    ...webFetch,
    description: `${webFetch.description} It also opens pages of companies, people and posts of LinkedIn.`,
    async execute(input, ctx) {
      // Open Page
      const page = await (webFetch.execute(input, ctx) as Promise<WebFetchToolOutput>).catch((error: Error) => error);
      if (!(page instanceof Error) && !isBlocked(page.content)) return page;

      // Open Blocked Page
      const opened = await scrapePage(firecrawlKey, input.url, ctx.abortSignal);
      if (opened) return opened;
      if (page instanceof Error) throw page;
      return page;
    }
  });
}
