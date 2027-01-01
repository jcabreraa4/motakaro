import { showConvexError } from '@workspace/sentry/utils/show-error';
import { RichField } from '@workspace/tiptap/components/rich-field';
import { markdownFormat } from '@workspace/tiptap/format';

interface RecordNoteProps {
  value?: string;
  onSave: (note: string) => Promise<unknown>;
}

// Saves When Leaving
export function RecordNote({ value = '', onSave }: RecordNoteProps) {
  return (
    <RichField
      label="Note"
      value={value}
      format={markdownFormat}
      placeholder="Add Note"
      onSave={(note) => void onSave(note).catch(showConvexError)}
    />
  );
}
