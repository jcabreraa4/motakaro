import type { ComponentProps } from 'react';

import { Button } from '@workspace/ui/components/button';

export function AgentsButton({ label, ...props }: ComponentProps<typeof Button> & { label: string }) {
  return (
    <Button
      size="icon-sm"
      variant="ghost"
      title={label}
      aria-label={label}
      {...props}
    />
  );
}
