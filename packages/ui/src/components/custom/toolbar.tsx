import type { LucideIcon } from 'lucide-react';

import { Button } from '@workspace/ui/components/button';
import { TextTooltip } from '@workspace/ui/components/custom/text-tooltip';
import { Separator } from '@workspace/ui/components/separator';
import { cn } from '@workspace/ui/lib/utils';

interface ToolbarButtonProps extends React.ComponentProps<typeof Button> {
  icon: LucideIcon;
  label?: string;
  isActive?: boolean;
}

export function ToolbarButton({ icon: Icon, label, isActive, ...props }: ToolbarButtonProps) {
  return (
    <TextTooltip text={label}>
      <Button
        size="icon"
        variant={isActive ? 'secondary' : 'ghost'}
        aria-label={label}
        {...props}
      >
        <Icon />
      </Button>
    </TextTooltip>
  );
}

export function ToolbarSeparator({ className }: { className?: string }) {
  return (
    <Separator
      orientation="vertical"
      className={cn('mx-1 data-vertical:h-4 data-vertical:self-auto', className)}
    />
  );
}
