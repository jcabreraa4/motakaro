const maxTerms = 16; // Convex Search Limit

// Without Accents or Capitals
export function toWords(...texts: (string | undefined)[]) {
  return texts
    .filter(Boolean)
    .join(' ')
    .normalize('NFD')
    .replace(/[\u0300-\u036f¿¡]/g, '') // Accents and Opening Marks
    .toLowerCase()
    .trim();
}

// Every Word, Any Order
export function matchesWords(words: string, search: string) {
  return toWords(search)
    .split(/\s+/)
    .every((word) => words.includes(word));
}

// Terms for Convex
export function toTerms(search: string) {
  return toWords(search)
    .split(/[^\p{L}\p{N}]+/u)
    .slice(0, maxTerms)
    .join(' ');
}
