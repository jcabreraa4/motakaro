import { describe, expect, it } from 'vitest';

import { getLength, postFormat } from '@workspace/publishing/utils/post-format';

const { parse, serialize } = postFormat;

const bold = (text: string) => serialize({ type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text, marks: [{ type: 'bold' }] }] }] });

describe('Post format', () => {
  it('keeps any plain text as it was', () => {
    for (const text of ['', 'Hola', 'One\n\nTwo\n', '• One\n• Two\n\n1. First\n2. Second\nEnd', '3. Alone', '01. One\n02. Two', '#tag @name ñandú 👩‍💻 * _ **no**']) expect(serialize(parse(text))).toBe(text);
  });

  it('writes bold with other letters, also with accents, and reads them back', () => {
    const text = bold('Año 2027, ¿qué tal?');
    expect(text.startsWith('𝗔')).toBe(true);
    expect(
      parse(text)
        .content![0]!.content!.map(({ text }) => text)
        .join('')
    ).toBe('Año 2027, ¿qué tal?');
    expect(serialize(parse(text))).toBe(text);
  });

  it('counts like each network', () => {
    expect(getLength('Hola', 'twitter')).toBe(4);
    expect(getLength(bold('Hola'), 'twitter')).toBe(8);
    expect(getLength('👩‍💻', 'twitter')).toBe(2);
    expect(getLength('See https://motakaro.com/a/very/long/address', 'twitter')).toBe(27);
    expect(getLength(bold('Hola'), 'linkedin')).toBe(8);
  });
});
