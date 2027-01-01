import { useId } from 'react';

import { Label } from '@workspace/ui/components/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@workspace/ui/components/select';
import type { Option } from '@workspace/ui/lib/find-option';
import { cn } from '@workspace/ui/lib/utils';

interface SelectFieldProps<T extends string> {
  label: string;
  options: Option<T>[];
  value: T;
  onValueChange: (value: T) => void;
  isChanged?: boolean; // Marks the Changes
  className?: string;
}

export function SelectField<T extends string>({ label, options, value, onValueChange, isChanged, className }: SelectFieldProps<T>) {
  const id = useId();

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <Label htmlFor={id}>{label}</Label>
      <Select
        value={value}
        onValueChange={(value) => onValueChange(value as T)}
      >
        <SelectTrigger
          id={id}
          className={cn('w-full', isChanged && 'border-red-500')}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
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
    </div>
  );
}
