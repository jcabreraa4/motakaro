import type { LucideIcon } from 'lucide-react';

import { DropdownMenuItem } from '@workspace/ui/components/dropdown-menu';

interface ActionsItemProps extends Omit<React.ComponentProps<typeof DropdownMenuItem>, 'children' | 'onSelect'> {
  icon: LucideIcon;
  label: string;
  isKeptOpen?: boolean; // Keeps the Menu Open
}

export function ActionsItem({ icon: Icon, label, isKeptOpen, ...props }: ActionsItemProps) {
  return (
    <DropdownMenuItem
      className="cursor-pointer"
      onSelect={(e) => isKeptOpen && e.preventDefault()}
      {...props}
    >
      <Icon />
      {label}
    </DropdownMenuItem>
  );
}
