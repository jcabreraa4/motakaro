import { NoteField } from '@workspace/tiptap/components/note-field';
import { SwitchField } from '@workspace/ui/components/custom/switch-field';
import { TextField } from '@workspace/ui/components/custom/text-field';

interface MainInfo {
  name: string;
  note: string;
  starred: boolean;
}

interface MainFieldsProps<Info> {
  noun: string;
  info: Info;
  setInfo: (info: Info) => void;
  original: Info; // Marks the Changes
}

// First Group of Sheets
export function MainFields<Info extends MainInfo>({ noun, info, setInfo, original }: MainFieldsProps<Info>) {
  return (
    <>
      <TextField
        label="Name"
        placeholder={`Untitled ${noun}`}
        value={info.name}
        onValueChange={(name) => setInfo({ ...info, name })}
        isChanged={info.name !== original.name}
      />
      <NoteField
        value={info.note}
        onValueChange={(note) => setInfo({ ...info, note })}
        isChanged={info.note !== original.note}
      />
      <SwitchField
        label="Starred"
        checked={info.starred}
        onCheckedChange={(starred) => setInfo({ ...info, starred })}
        isChanged={info.starred !== original.starred}
        className="hidden xl:flex"
      />
    </>
  );
}
