import type { ComponentProps } from 'react';

import { Badge } from '@workspace/ui/components/badge';

// From White to Black as It Advances: `outline`, `secondary`, `motakaro`, `green`, `default`, and `destructive` When It Fails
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
