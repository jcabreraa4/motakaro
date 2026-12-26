import type { LucideIcon } from 'lucide-react';

import { cn } from '@workspace/ui/lib/utils';

interface CornerIconProps {
  icon: LucideIcon;
  label: string;
  className?: string;
}

// Sits on the Corner of an Icon or Avatar, the Parent Is Relative
export function CornerIcon({ icon: Icon, label, className }: CornerIconProps) {
  return (
    <Icon
      aria-label={label}
      className={cn('absolute -right-1.5 -bottom-1.5 z-10 size-4.5 fill-yellow-500 text-background', className)}
    />
  );
}
