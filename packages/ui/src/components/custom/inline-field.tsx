import { Input } from '@workspace/ui/components/input';
import { Textarea } from '@workspace/ui/components/textarea';
import { cn } from '@workspace/ui/lib/utils';

interface InlineFieldProps {
  label: string;
  value?: string;
  placeholder: string;
  required?: boolean;
  isMultiline?: boolean;
  className?: string;
  onSave: (value: string) => void;
}

// Saves on Blur
export function InlineField({ label, value = '', placeholder, required, isMultiline, className, onSave }: InlineFieldProps) {
  const Component = isMultiline ? Textarea : Input;

  function handleBlur(e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const next = e.target.value.trim();
    if (required && !next) e.target.value = value;
    else if (next !== value) onSave(next);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) {
    if (e.key === 'Escape') e.currentTarget.value = value;
    if (e.key === 'Escape' || (e.key === 'Enter' && !isMultiline)) e.currentTarget.blur();
  }

  return (
    <Component
      key={value}
      aria-label={label}
      defaultValue={value}
      placeholder={placeholder}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      className={cn('border-transparent bg-transparent px-2 text-ellipsis shadow-none hover:bg-muted focus-visible:bg-transparent dark:bg-transparent', className)}
    />
  );
}
