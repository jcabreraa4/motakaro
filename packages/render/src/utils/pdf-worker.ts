import { pdfjs } from 'react-pdf';

// Missing in Safari 17
URL.parse ??= (url, base) => (URL.canParse(url, base) ? new URL(url, base) : null);

// Missing in Safari 18
function getOrInsertComputed<K, V>(this: Map<K, V>, key: K, compute: (key: K) => V) {
  if (!this.has(key)) this.set(key, compute(key));
  return this.get(key);
}
for (const { prototype } of [Map, WeakMap]) {
  if (!('getOrInsertComputed' in prototype)) Object.defineProperty(prototype, 'getOrInsertComputed', { value: getOrInsertComputed });
}

// Supports Older Browsers
pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/legacy/build/pdf.worker.min.mjs`;
