import type { ComponentProps } from 'react';

import { Badge } from '@workspace/ui/components/badge';

// From White to Black
export function StatusBadge({ status, variant }: { status: string; variant: ComponentProps<typeof Badge>['variant'] }) {
  return (
    <Badge
      variant={variant}
      className="w-24 capitalize"
    >
      {status}
    </Badge>
  );
}
