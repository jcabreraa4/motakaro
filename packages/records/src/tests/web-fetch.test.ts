import type { ToolContext } from 'eve/tools';
import { webFetch } from 'eve/tools/web_fetch';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { fetchPage } from '../tools/web-fetch';

const url = 'https://www.linkedin.com/company/motakaro';
const ctx = { abortSignal: new AbortController().signal } as ToolContext;

const page = (content: string) => ({ content, contentType: 'text/markdown', truncated: false, url });
const open = () => fetchPage('key').execute({ url }, ctx);

function mockFirecrawl(status: number, body: object) {
  const scrape = vi.fn(async () => Response.json(body, { status }));
  vi.stubGlobal('fetch', scrape);
  return scrape;
}

describe('web fetch', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('spends no credits on pages that open or do not exist', async () => {
    const scrape = mockFirecrawl(200, {});
    for (const content of ['Welcome', 'Request failed with status code: 404']) {
      vi.spyOn(webFetch, 'execute').mockResolvedValueOnce(page(content));
      expect(await open()).toEqual(page(content));
    }
    expect(scrape).not.toHaveBeenCalled();
  });

  it('opens blocked pages with Firecrawl', async () => {
    mockFirecrawl(200, { data: { markdown: '# Motakaro' } });
    vi.spyOn(webFetch, 'execute').mockResolvedValueOnce(page('Request failed with status code: 403'));
    expect(await open()).toEqual(page('# Motakaro'));
    vi.spyOn(webFetch, 'execute').mockRejectedValueOnce(new Error('Invalid HTTP status code: 999'));
    expect(await open()).toEqual(page('# Motakaro'));
  });

  it('keeps the first answer without credits', async () => {
    mockFirecrawl(402, { error: 'Insufficient credits' });
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(webFetch, 'execute').mockRejectedValueOnce(new Error('Invalid HTTP status code: 999'));
    await expect(open()).rejects.toThrow('999');
  });
});
