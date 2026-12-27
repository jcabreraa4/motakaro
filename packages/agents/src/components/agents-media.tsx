import { useState } from 'react';

import type { EveToolPart } from 'eve/react';
import { CheckIcon, DownloadIcon, ExternalLinkIcon, ImagePlusIcon, PaperclipIcon } from 'lucide-react';
import { toast } from 'sonner';

import { AgentsButton } from '@workspace/agents/components/agents-button';
import { useAgentsStore } from '@workspace/agents/store/agents-store';
import { showError } from '@workspace/sentry/utils/show-error';
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@workspace/ui/components/dialog';

interface GeneratedMedia {
  input: { name: string; ratio: string };
  output: { id: string };
}

interface AgentsMediaProps {
  part: EveToolPart;
  onSave?: (id: string) => Promise<boolean>;
}

export function AgentsMedia({ part, onSave }: AgentsMediaProps) {
  const [saved, setSaved] = useState(false);

  const { input, output } = part as unknown as GeneratedMedia;
  const isVideo = part.name === 'generate_video';
  const url = `/api/multimedia/${output.id}`;

  // Without Cache, Since the Copy of the Page Can Not Be Read
  async function handleAttach() {
    const response = await fetch(url, { cache: 'no-store' });
    if (!response.ok) throw new Error(`Image not loaded with ${response.status}`);
    const image = await response.blob();

    // Attach Image
    const { files, setFiles } = useAgentsStore.getState();
    setFiles([...files, new File([image], input.name, { type: image.type })]);
  }

  function handleSave() {
    onSave?.(output.id)
      .then((added) => {
        setSaved(true);
        toast.success(added ? 'File saved successfully.' : 'File already saved.');
      })
      .catch(showError);
  }

  return (
    <div className="flex flex-col gap-2">
      {isVideo ? (
        <video
          controls
          src={url}
          preload="metadata"
          aria-label={input.name}
          style={{ aspectRatio: input.ratio.replace(':', '/') }}
          className="w-full rounded-xl border bg-muted"
        />
      ) : (
        <Dialog>
          <DialogTrigger className="cursor-zoom-in">
            <img
              src={url}
              alt={input.name}
              style={{ aspectRatio: input.ratio.replace(':', '/') }}
              className="w-full rounded-xl border bg-muted object-cover"
            />
          </DialogTrigger>
          <DialogContent
            showCloseButton={false}
            className="w-max overflow-hidden p-0 sm:max-w-[90vw]"
          >
            <DialogTitle className="sr-only">{input.name}</DialogTitle>
            <img
              src={url}
              alt={input.name}
              className="max-h-[90vh]"
            />
          </DialogContent>
        </Dialog>
      )}
      <div className="-ml-2 flex gap-1">
        <AgentsButton
          asChild
          label="Download"
        >
          <a href={`${url}/download`}>
            <DownloadIcon />
          </a>
        </AgentsButton>
        {onSave && (
          <AgentsButton
            label="Save to Multimedia"
            disabled={saved}
            onClick={handleSave}
          >
            {saved ? <CheckIcon /> : <ImagePlusIcon />}
          </AgentsButton>
        )}
        {!isVideo && (
          <AgentsButton
            label="Attach to Message"
            onClick={() => handleAttach().catch(showError)}
          >
            <PaperclipIcon />
          </AgentsButton>
        )}
        <AgentsButton
          asChild
          label="Open in a new Tab"
        >
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
          >
            <ExternalLinkIcon />
          </a>
        </AgentsButton>
      </div>
    </div>
  );
}
