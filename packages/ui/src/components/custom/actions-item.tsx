import type { LucideIcon } from 'lucide-react';

import { DropdownMenuItem } from '@workspace/ui/components/dropdown-menu';

interface ActionsItemProps extends Omit<React.ComponentProps<typeof DropdownMenuItem>, 'children' | 'onSelect'> {
  icon: LucideIcon;
  label: string;
  keepsOpen?: boolean; // The Menu Stays, for the Ones That Open Something Over It
}

export function ActionsItem({ icon: Icon, label, keepsOpen, ...props }: ActionsItemProps) {
  return (
    <DropdownMenuItem
      className="cursor-pointer"
      onSelect={(e) => keepsOpen && e.preventDefault()}
      {...props}
    >
      <Icon />
      {label}
    </DropdownMenuItem>
  );
}
