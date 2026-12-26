import { useQuery } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@workspace/ui/components/select';
import { cn } from '@workspace/ui/lib/utils';

interface AdminsSelectProps {
  id?: string;
  value: string;
  onValueChange: (id: string) => void;
  className?: string;
}

export function AdminsSelect({ id, value, onValueChange, className }: AdminsSelectProps) {
  const admins = useQuery(api.admins.list, {});

  return (
    <Select
      value={value || 'none'}
      onValueChange={(value) => onValueChange(value === 'none' ? '' : value)}
    >
      <SelectTrigger
        id={id}
        className={cn('w-full', className)}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectItem value="none">None</SelectItem>
          {admins?.map((admin) => (
            <SelectItem
              key={admin._id}
              value={admin._id}
            >
              {admin.name} {admin.surname}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
