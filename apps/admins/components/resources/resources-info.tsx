import { GlobeIcon, NewspaperIcon, StarIcon } from 'lucide-react';

import { CornerIcon } from '@workspace/ui/components/custom/corner-icon';
import { cn } from '@workspace/ui/lib/utils';

interface ResourceInfoProps {
  name: string;
  published: boolean;
  isStarred?: boolean;
  className?: string;
}

export function ResourcesInfo({ name, published, isStarred, className }: ResourceInfoProps) {
  return (
    <div className={cn('flex h-13 min-w-0 flex-col gap-1', className)}>
      <div className="flex items-center">
        <div className="min-w-9">
          <div className="relative w-fit">
            <NewspaperIcon />
            {published && (
              <CornerIcon
                icon={GlobeIcon}
                label="Published"
                className="-top-1.5 bottom-auto fill-motakaro"
              />
            )}
            {isStarred && (
              <CornerIcon
                icon={StarIcon}
                label="Starred"
              />
            )}
          </div>
        </div>
        <p className="truncate text-lg font-semibold">{name || 'Untitled Resource'}</p>
      </div>
      <p className="truncate text-sm text-muted-foreground">{published ? 'Published' : 'Not Published'}</p>
    </div>
  );
}
