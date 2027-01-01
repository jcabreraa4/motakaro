import { DetailRow } from '@workspace/ui/components/custom/detail-row';
import { InlineField } from '@workspace/ui/components/custom/inline-field';

interface DetailFieldProps {
  label: string;
  value?: string;
  required?: boolean;
  onSave: (value: string) => void;
}

// Edited in Its Place
export function DetailField({ label, value, required, onSave }: DetailFieldProps) {
  return (
    <DetailRow label={label}>
      <InlineField
        label={label}
        value={value}
        placeholder={`Add ${label}`}
        required={required}
        onSave={onSave}
      />
    </DetailRow>
  );
}
