import { DetailRow } from '@workspace/ui/components/custom/detail-row';
import { InlineField } from '@workspace/ui/components/custom/inline-field';

interface DetailFieldProps {
  label: string;
  value?: string;
  link?: string; // Opened at the End
  required?: boolean;
  onSave: (value: string) => void;
}

// Edited in Its Place
export function DetailField({ label, value, link, required, onSave }: DetailFieldProps) {
  return (
    <DetailRow
      label={label}
      link={link}
    >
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
