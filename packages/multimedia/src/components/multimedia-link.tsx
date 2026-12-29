import { InfoIcon, LinkIcon } from 'lucide-react';

import type { ClientMediaFile } from '@workspace/backend/schema';
import { Button } from '@workspace/ui/components/button';
import { copyString } from '@workspace/ui/lib/copy-string';
import { cn } from '@workspace/ui/lib/utils';

export function MultimediaLink({ file }: { file: ClientMediaFile }) {
  const isPublic = file.bucket === 'public';

  return (
    <Button
      variant="outline"
      className={cn('truncate', !isPublic && 'pointer-events-none')}
      onClick={() => copyString({ text: file.url, type: 'link' })}
    >
      {isPublic ? <LinkIcon /> : <InfoIcon />}
      <span className="truncate">{isPublic ? file.url : 'Private files do not have a persistent link'}</span>
    </Button>
  );
}
