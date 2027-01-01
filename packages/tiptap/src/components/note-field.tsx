import { RichField } from '@workspace/tiptap/components/rich-field';
import { markdownFormat } from '@workspace/tiptap/format';
import { Label } from '@workspace/ui/components/label';

interface NoteFieldProps {
  value: string;
  onValueChange: (value: string) => void;
  isChanged?: boolean; // Marks the Changes
  placeholder?: string;
  disabled?: boolean;
  action?: React.ReactNode; // End of the Label
}

// Used by Sheets
export function NoteField({ value, onValueChange, isChanged, placeholder = 'Add Note', disabled, action }: NoteFieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <Label>Note</Label>
        {action}
      </div>
      <RichField
        label="Note"
        value={value}
        format={markdownFormat}
        placeholder={placeholder}
        disabled={disabled}
        onChange={onValueChange}
        className={isChanged ? 'border-red-500' : undefined}
      />
    </div>
  );
}
