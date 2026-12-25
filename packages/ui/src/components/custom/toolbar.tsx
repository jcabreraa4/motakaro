import type { LucideIcon } from 'lucide-react';

import { Button } from '@workspace/ui/components/button';
import { Separator } from '@workspace/ui/components/separator';
import { cn } from '@workspace/ui/lib/utils';

interface ToolbarButtonProps extends React.ComponentProps<typeof Button> {
  icon: LucideIcon;
  label?: string;
  isActive?: boolean;
}

export function ToolbarButton({ icon: Icon, label, isActive, ...props }: ToolbarButtonProps) {
  return (
    <Button
      size="icon"
      variant={isActive ? 'secondary' : 'ghost'}
      title={label}
      aria-label={label}
      {...props}
    >
      <Icon />
    </Button>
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
