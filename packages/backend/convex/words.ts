import type { PaginationResult } from 'convex/server';

const maxTerms = 16; // Limit of Convex in Each Search

// Searches and Names Are Compared Without Accents or Capitals
export function toWords(...texts: (string | undefined)[]) {
  return texts
    .filter(Boolean)
    .join(' ')
    .normalize('NFD')
    .replace(/[\u0300-\u036f¿¡]/g, '') // Accents and Opening Marks
    .toLowerCase()
    .trim();
}

// Every Word Has to Appear, in Any Order
export function matchesWords(words: string, search: string) {
  return toWords(search)
    .split(/\s+/)
    .every((word) => words.includes(word));
}

// What the Search Indexes of Convex Receive
export function toTerms(search: string) {
  return toWords(search)
    .split(/[^\p{L}\p{N}]+/u)
    .slice(0, maxTerms)
    .join(' ');
}

// They Also Return the Records With Only Some of the Words
export function keepMatches<T extends { words?: string }>(result: PaginationResult<T>, search: string): PaginationResult<T> {
  return { ...result, page: result.page.filter((record) => matchesWords(record.words ?? '', search)) };
}

export function toSinglePage<T>(record: T | null): PaginationResult<T> {
  return { page: record ? [record] : [], isDone: true, continueCursor: '' };
}
