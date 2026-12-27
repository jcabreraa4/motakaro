// Vercel Rejects Bodies Over 4.5 MB
export const fileLimits = {
  count: 3,
  size: 3 * 1024 * 1024,
  types: ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'application/pdf', 'audio/mpeg', 'audio/mp4', 'audio/x-m4a', 'audio/ogg', 'audio/wav', 'audio/webm']
};
