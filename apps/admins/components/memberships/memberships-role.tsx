import type { Membership } from '@workspace/backend/schema';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@workspace/ui/components/select';
import { cn } from '@workspace/ui/lib/utils';

interface MembershipsRoleProps {
  value: Membership['role'];
  onValueChange: (value: Membership['role']) => void;
  className?: string;
}

export function MembershipsRole({ value, onValueChange, className }: MembershipsRoleProps) {
  return (
    <Select
      value={value}
      onValueChange={onValueChange}
    >
      <SelectTrigger
        aria-label="Role"
        className={cn('w-full cursor-pointer', className)}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectItem value="org:member">Member</SelectItem>
          <SelectItem value="org:admin">Admin</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
