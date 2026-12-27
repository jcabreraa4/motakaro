import type { ComponentProps } from 'react';

import { Button } from '@workspace/ui/components/button';
import { TextTooltip } from '@workspace/ui/components/custom/text-tooltip';

export function AgentsButton({ label, ...props }: ComponentProps<typeof Button> & { label: string }) {
  return (
    <TextTooltip
      text={label}
      side="bottom"
    >
      <Button
        size="icon-sm"
        variant="ghost"
        aria-label={label}
        {...props}
      />
    </TextTooltip>
  );
}
