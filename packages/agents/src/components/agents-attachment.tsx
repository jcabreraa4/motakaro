import { AgentsFile } from '@workspace/agents/components/agents-file';
import { AudioPlayer } from '@workspace/ui/components/custom/audio-player';
import { MediaDialog } from '@workspace/ui/components/custom/media-dialog';
import { Dialog, DialogTrigger } from '@workspace/ui/components/dialog';

interface AgentsAttachmentProps {
  name?: string;
  type: string;
  url?: string;
}

// Sent by the Person
export function AgentsAttachment({ name = 'Untitled File', type, url }: AgentsAttachmentProps) {
  if (url && type.startsWith('image')) {
    return (
      <Dialog>
        <DialogTrigger className="cursor-zoom-in">
          <img
            src={url}
            alt={name}
            className="max-h-80 rounded-xl border bg-muted"
          />
        </DialogTrigger>
        <MediaDialog name={name}>
          <img
            src={url}
            alt={name}
          />
        </MediaDialog>
      </Dialog>
    );
  }

  if (url && type.startsWith('audio')) {
    return (
      <AudioPlayer
        src={url}
        name={name}
      />
    );
  }

  const file = (
    <AgentsFile
      name={name}
      type={type}
    />
  );

  return url ? (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
    >
      {file}
    </a>
  ) : (
    file
  );
}
