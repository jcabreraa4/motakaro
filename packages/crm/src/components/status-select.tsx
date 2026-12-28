import type { Person } from '@workspace/backend/schema';
import { peopleStatuses } from '@workspace/crm/utils/people-data';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@workspace/ui/components/select';

interface StatusSelectProps {
  value: Person['status'];
  onValueChange: (status: Person['status']) => void;
  className?: string;
}

export function StatusSelect({ value, onValueChange, className }: StatusSelectProps) {
  return (
    <Select
      value={value}
      onValueChange={(value) => onValueChange(value as Person['status'])}
    >
      <SelectTrigger
        aria-label="Status"
        className={className}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {peopleStatuses.map((status) => (
            <SelectItem
              key={status.value}
              value={status.value}
            >
              {status.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
