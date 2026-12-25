import { pdfjs } from 'react-pdf';

// Shared by Every PDF Component
pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;
