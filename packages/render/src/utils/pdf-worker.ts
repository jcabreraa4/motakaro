import { pdfjs } from 'react-pdf';

// Missing in Safari 17
URL.parse ??= (url, base) => (URL.canParse(url, base) ? new URL(url, base) : null);

// Supports Older Browsers
pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/legacy/build/pdf.worker.min.mjs`;
