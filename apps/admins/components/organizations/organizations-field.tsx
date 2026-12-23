import { Input } from '@workspace/ui/components/input';
import { Textarea } from '@workspace/ui/components/textarea';
import { cn } from '@workspace/ui/lib/utils';

interface OrganizationsFieldProps {
  label: string;
  value?: string;
  placeholder: string;
  required?: boolean;
  multiline?: boolean;
  className?: string;
  onSave: (value: string) => void;
}

// Looks Like Text, Saves on Blur
export function OrganizationsField({ label, value = '', placeholder, required, multiline, className, onSave }: OrganizationsFieldProps) {
  const Component = multiline ? Textarea : Input;

  function handleBlur(e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const next = e.target.value.trim();
    if (required && !next) e.target.value = value;
    else if (next !== value) onSave(next);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) {
    if (e.key === 'Escape') e.currentTarget.value = value;
    if (e.key === 'Escape' || (e.key === 'Enter' && !multiline)) e.currentTarget.blur();
  }

  return (
    <Component
      key={value}
      aria-label={label}
      defaultValue={value}
      placeholder={placeholder}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      className={cn('border-transparent bg-transparent px-2 shadow-none hover:bg-muted focus-visible:bg-transparent dark:bg-transparent', className)}
    />
  );
}
