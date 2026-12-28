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
  disabled?: boolean;
  action?: React.ReactNode; // At the End of the Label
  className?: string;
}

export function TextField({ label, placeholder, value, onValueChange, isChanged, multiline, disabled, action, className }: TextFieldProps) {
  const id = useId();

  const Component = multiline ? Textarea : Input;

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div className="flex items-center justify-between">
        <Label htmlFor={id}>{label}</Label>
        {action}
      </div>
      <Component
        id={id}
        placeholder={placeholder}
        value={value}
        disabled={disabled}
        onChange={(e) => onValueChange(e.target.value)}
        className={cn(multiline && 'h-20', isChanged && 'border-red-500')}
      />
    </div>
  );
}
