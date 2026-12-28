import { useEffect, useRef } from 'react';

import { Spinner } from '@workspace/ui/components/spinner';
import { cn } from '@workspace/ui/lib/utils';

export interface LoadMoreProps {
  hasMore: boolean;
  loadMore: () => void;
}

// Loads the Next Records Before Reaching the End, the Parent Is What Scrolls
export function LoadMore({ hasMore, loadMore, className }: LoadMoreProps & { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(([entry]) => entry?.isIntersecting && loadMore(), { root: ref.current.parentElement, rootMargin: '600px' });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [hasMore, loadMore]);

  if (!hasMore) return null;

  return (
    <div
      ref={ref}
      className={cn('flex h-14 shrink-0 items-center justify-center', className)}
    >
      <Spinner />
    </div>
  );
}
