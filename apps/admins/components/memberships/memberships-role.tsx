import type { Membership } from '@workspace/backend/schema';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@workspace/ui/components/select';
import type { Option } from '@workspace/ui/lib/find-option';
import { cn } from '@workspace/ui/lib/utils';

export const membershipsRoles: Option<Membership['role']>[] = [
  { value: 'org:member', label: 'Member' },
  { value: 'org:admin', label: 'Admin' }
];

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
          {membershipsRoles.map((role) => (
            <SelectItem
              key={role.value}
              value={role.value}
            >
              {role.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
