import { SwitchField } from '@workspace/ui/components/custom/switch-field';
import { TextField } from '@workspace/ui/components/custom/text-field';

interface ClientInfo {
  clientVisible: boolean;
  clientNote?: string;
  clientStarred?: boolean;
}

interface ClientsFieldsProps<Info> {
  info: Info;
  setInfo: (info: Info) => void;
  original?: Info; // Marks the Changes
}

// Only What the Record Has
export function ClientsFields<Info extends ClientInfo>({ info, setInfo, original = info }: ClientsFieldsProps<Info>) {
  return (
    <>
      {info.clientNote !== undefined && (
        <TextField
          label="Note"
          value={info.clientNote}
          onValueChange={(clientNote) => setInfo({ ...info, clientNote })}
          isChanged={info.clientNote !== original.clientNote}
          isMultiline
        />
      )}
      {info.clientStarred !== undefined && (
        <SwitchField
          label="Starred"
          checked={info.clientStarred}
          onCheckedChange={(clientStarred) => setInfo({ ...info, clientStarred })}
          isChanged={info.clientStarred !== original.clientStarred}
          className="hidden xl:flex"
        />
      )}
      <SwitchField
        label="Visible"
        checked={info.clientVisible}
        onCheckedChange={(clientVisible) => setInfo({ ...info, clientVisible })}
        isChanged={info.clientVisible !== original.clientVisible}
      />
    </>
  );
}
