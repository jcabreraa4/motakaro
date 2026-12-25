'use client';

import { useEffect, useRef, useState } from 'react';
import { Document, Page } from 'react-pdf';

import { RenderLoader } from '@workspace/render/components/render-loader';
import '@workspace/render/utils/pdf-worker';
import { cn } from '@workspace/ui/lib/utils';

interface RenderPdfProps {
  src: string;
  fill?: boolean;
  className?: string;
  onError?: () => void;
}

export function RenderPdf({ src, fill, className, onError }: RenderPdfProps) {
  const [pages, setPages] = useState(0);

  // Fill Container
  if (fill) {
    return (
      <Document
        file={src}
        loading={<RenderLoader />}
        onLoadError={onError}
        className={className}
      >
        <Page
          width={400}
          pageNumber={1}
          renderAnnotationLayer={false}
          renderTextLayer={false}
        />
      </Document>
    );
  }

  // Expand Contained
  return (
    <Document
      file={src}
      loading={<RenderLoader />}
      onLoadSuccess={({ numPages }) => setPages(numPages)}
      onLoadError={onError}
      className={cn('mx-auto flex max-w-4xl flex-col gap-5', className)}
    >
      {Array.from({ length: pages }, (_, index) => (
        <RenderPage
          key={index}
          pageNumber={index + 1}
        />
      ))}
    </Document>
  );
}

// Draws the Page Only While It Is Near the Screen, so Long Documents Stay Fast
function RenderPage({ pageNumber }: { pageNumber: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [aspectRatio, setAspectRatio] = useState(210 / 297);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry!.isIntersecting), { scrollMargin: '100%' });
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ aspectRatio }}
      className="shrink-0 overflow-hidden rounded-md border bg-white"
    >
      {visible && (
        <Page
          width={1024}
          loading=""
          pageNumber={pageNumber}
          renderAnnotationLayer={false}
          renderTextLayer={false}
          onLoadSuccess={({ originalWidth, originalHeight }) => setAspectRatio(originalWidth / originalHeight)}
          className="[&_canvas]:h-auto! [&_canvas]:w-full!"
        />
      )}
    </div>
  );
}
