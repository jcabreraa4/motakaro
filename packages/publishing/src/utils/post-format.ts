import type { JSONContent } from '@tiptap/core';
import { StarterKit } from '@tiptap/starter-kit';

import type { Account } from '@workspace/backend/schema';
import type { RichFormat } from '@workspace/tiptap/format';

// LinkedIn and X have no formatting, so bold and italic are other letters of Unicode, and the lists are signs at the start of the line. What is stored is exactly what is published.

const ranges = [
  { marks: ['bold'], upper: 0x1d5d4, lower: 0x1d5ee, digits: 0x1d7ec },
  { marks: ['italic'], upper: 0x1d608, lower: 0x1d622 },
  { marks: ['bold', 'italic'], upper: 0x1d63c, lower: 0x1d656 }
];

const bullet = '• ';

const accents = /\p{M}/u;

function getRange(marks: string[]) {
  return ranges.find((range) => range.marks.length === marks.length && range.marks.every((mark) => marks.includes(mark)));
}

// Accents Stay Apart
function toStyled(text: string, marks: string[]) {
  const range = getRange(marks);
  if (!range) return text;

  const letters = [...text.normalize('NFD')].map((letter) => {
    if (letter >= 'A' && letter <= 'Z') return String.fromCodePoint(range.upper + letter.charCodeAt(0) - 65);
    if (letter >= 'a' && letter <= 'z') return String.fromCodePoint(range.lower + letter.charCodeAt(0) - 97);
    if (range.digits && letter >= '0' && letter <= '9') return String.fromCodePoint(range.digits + letter.charCodeAt(0) - 48);
    return letter;
  });
  return letters.join('').normalize('NFC');
}

function readLetter(letter: string) {
  const code = letter.codePointAt(0)!;
  for (const { marks, upper, lower, digits } of ranges) {
    if (code >= upper && code < upper + 26) return { text: String.fromCharCode(65 + code - upper), marks };
    if (code >= lower && code < lower + 26) return { text: String.fromCharCode(97 + code - lower), marks };
    if (digits && code >= digits && code < digits + 10) return { text: String.fromCharCode(48 + code - digits), marks };
  }
  return { text: letter, marks: [] };
}

function toNodes(line: string): JSONContent[] {
  const parts: { text: string; marks: string[] }[] = [];

  for (const letter of line) {
    const read = readLetter(letter);
    const last = parts.at(-1);
    if (last && (accents.test(letter) || last.marks === read.marks || (!last.marks.length && !read.marks.length))) last.text += read.text;
    else parts.push(read);
  }

  return parts.map(({ text, marks }) => ({ type: 'text', text: marks.length ? text.normalize('NFC') : text, marks: marks.map((type) => ({ type })) }));
}

const toParagraph = (line: string): JSONContent => ({ type: 'paragraph', content: line ? toNodes(line) : [] });

const toItem = (line: string): JSONContent => ({ type: 'listItem', content: [toParagraph(line)] });

function parse(text: string): JSONContent {
  const content: JSONContent[] = [];

  for (const line of text.split('\n')) {
    const last = content.at(-1);
    const number = Number(line.match(/^([1-9]\d*)\. /)?.[1]);

    if (line.startsWith(bullet)) {
      const item = toItem(line.slice(bullet.length));
      if (last?.type === 'bulletList') last.content!.push(item);
      else content.push({ type: 'bulletList', content: [item] });
    } else if (last?.type === 'orderedList' && number === last.content!.length + 1) last.content!.push(toItem(line.slice(`${number}. `.length)));
    else if (number === 1) content.push({ type: 'orderedList', content: [toItem(line.slice('1. '.length))] });
    else content.push(toParagraph(line));
  }

  return { type: 'doc', content };
}

function toText({ type, text = '', marks = [], content = [] }: JSONContent): string {
  if (type === 'hardBreak') return '\n';
  if (type === 'text')
    return toStyled(
      text,
      marks.map((mark) => mark.type)
    );
  if (type === 'bulletList') return content.map((item) => `${bullet}${toText(item)}`).join('\n');
  if (type === 'orderedList') return content.map((item, index) => `${index + 1}. ${toText(item)}`).join('\n');
  return content.map(toText).join(type === 'doc' || type === 'listItem' ? '\n' : '');
}

// Only What Both Networks Show
export const postFormat: RichFormat = {
  extensions: [StarterKit.configure({ blockquote: false, code: false, codeBlock: false, heading: false, horizontalRule: false, link: false, strike: false, underline: false, trailingNode: false })],
  parse,
  serialize: toText
};

export const limits: Record<Account['platform'], number> = { linkedin: 3000, twitter: 280 };

const segmenter = new Intl.Segmenter();

// Like Each Network Counts
export function getLength(text: string, platform: Account['platform']) {
  if (platform === 'linkedin') return text.length;

  const urls = text.match(/https?:\/\/\S+/g) ?? [];
  const rest = text.replace(/https?:\/\/\S+/g, '');
  const letters = [...segmenter.segment(rest.normalize('NFC'))].map(({ segment }) => {
    if (/\p{Extended_Pictographic}/u.test(segment)) return 2;
    return [...segment].reduce((total, letter) => total + (isLight(letter.codePointAt(0)!) ? 1 : 2), 0);
  });
  return urls.length * 23 + letters.reduce((total, letter) => total + letter, 0);
}

function isLight(code: number) {
  return code <= 4351 || (code >= 8192 && code <= 8205) || (code >= 8208 && code <= 8223) || (code >= 8242 && code <= 8247);
}
