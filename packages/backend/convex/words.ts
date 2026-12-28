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
