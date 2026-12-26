import { FileTextIcon, GlobeIcon, HeadphonesIcon, ImageIcon, StarIcon, VideoIcon } from 'lucide-react';

import { extractType } from '@workspace/render/utils/extract-type';
import { stringifySize } from '@workspace/render/utils/stringify-size';
import { CornerIcon } from '@workspace/ui/components/custom/corner-icon';
import { cn } from '@workspace/ui/lib/utils';

interface MultimediaInfoProps {
  name: string;
  size: number;
  type: string;
  isPublic?: boolean;
  isStarred?: boolean;
  className?: string;
  showIcon?: boolean;
}

export function MultimediaInfo({ name, size, type, isPublic, isStarred, className, showIcon = true }: MultimediaInfoProps) {
  const fileType = extractType(type);
  const Icon = fileType === 'image' ? ImageIcon : fileType === 'video' ? VideoIcon : fileType === 'audio' ? HeadphonesIcon : FileTextIcon;

  return (
    <div className={cn('flex h-13 min-w-0 flex-col gap-1', className)}>
      <div className="flex items-center">
        {showIcon && (
          <div className="min-w-9">
            <div className="relative w-fit">
              <Icon />
              {isPublic && (
                <CornerIcon
                  icon={GlobeIcon}
                  label="Public"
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
        )}
        <p className="truncate text-lg font-semibold">{name || 'Untitled File'}</p>
      </div>
      <p className="text-sm text-muted-foreground">File size: {stringifySize(size)}</p>
    </div>
  );
}
