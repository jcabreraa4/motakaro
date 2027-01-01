import { describe, expect, it } from 'vitest';

import { markdownFormat } from '../format';

const { parse, serialize } = markdownFormat;

describe('Markdown format', () => {
  it('keeps everything that the agents write', () => {
    for (const text of ['**Bold** and *italic*', '- One\n- Two\n\n1. First\n2. Second', '# Title\n\nText & more', '- [x] Done\n- [ ] Pending', '![Plan](https://example.com/plan.png)', '| One | Two |\n| --- | --- |\n| 1   | 2   |']) expect(serialize(parse(text))).toBe(text);
  });
});
