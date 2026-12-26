import { useId } from 'react';

import { Field, FieldContent, FieldDescription, FieldLabel } from '@workspace/ui/components/field';
import { Switch } from '@workspace/ui/components/switch';
import { cn } from '@workspace/ui/lib/utils';

interface SwitchFieldProps {
  label: string;
  description?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  isChanged?: boolean; // Marks the Changes
  className?: string;
}

export function SwitchField({ label, description, checked, onCheckedChange, isChanged, className }: SwitchFieldProps) {
  const id = useId();

  return (
    <Field
      orientation="horizontal"
      className={className}
    >
      <FieldContent>
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
        {description && <FieldDescription>{description}</FieldDescription>}
      </FieldContent>
      <Switch
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
        className={cn(isChanged && 'border-red-500')}
      />
    </Field>
  );
}
