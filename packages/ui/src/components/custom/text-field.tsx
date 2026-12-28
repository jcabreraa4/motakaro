import { useId } from 'react';

import { Input } from '@workspace/ui/components/input';
import { Label } from '@workspace/ui/components/label';
import { Textarea } from '@workspace/ui/components/textarea';
import { cn } from '@workspace/ui/lib/utils';

interface TextFieldProps {
  label: string;
  placeholder?: string;
  value: string;
  onValueChange: (value: string) => void;
  isChanged?: boolean; // Marks the Changes
  multiline?: boolean;
  className?: string;
}

export function TextField({ label, placeholder, value, onValueChange, isChanged, multiline, className }: TextFieldProps) {
  const id = useId();

  const Component = multiline ? Textarea : Input;

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <Label htmlFor={id}>{label}</Label>
      <Component
        id={id}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
        className={cn(multiline && 'h-20', isChanged && 'border-red-500')}
      />
    </div>
  );
}
