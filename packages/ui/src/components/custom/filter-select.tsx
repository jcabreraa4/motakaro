import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@workspace/ui/components/select';
import type { Option } from '@workspace/ui/lib/find-option';
import { cn } from '@workspace/ui/lib/utils';

interface FilterSelectProps {
  options: Option[];
  value: string;
  onValueChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
}

export function FilterSelect({ options, value, onValueChange, disabled, className }: FilterSelectProps) {
  return (
    <Select
      value={value || 'all'}
      onValueChange={(value) => onValueChange(value === 'all' ? '' : value)}
    >
      <SelectTrigger
        disabled={disabled}
        className={cn('hidden min-w-50 xl:flex', className)}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectItem value="all">Unfiltered</SelectItem>
          {options.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
