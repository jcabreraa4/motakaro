import type { Membership } from '@workspace/backend/schema';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@workspace/ui/components/select';

interface MembershipsRoleProps {
  value: Membership['role'];
  onValueChange: (value: Membership['role']) => void;
}

export function MembershipsRole({ value, onValueChange }: MembershipsRoleProps) {
  return (
    <Select
      value={value}
      onValueChange={onValueChange}
    >
      <SelectTrigger
        aria-label="Role"
        className="w-full cursor-pointer"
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
