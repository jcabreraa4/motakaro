import { useRef, useState } from 'react';

import type { EveToolPart } from 'eve/react';
import { CheckIcon, DownloadIcon, ExpandIcon, ExternalLinkIcon, ImagePlusIcon, PaperclipIcon } from 'lucide-react';
import { toast } from 'sonner';

import { AgentsButton } from '@workspace/agents/components/agents-button';
import { useAgentsStore } from '@workspace/agents/store/agents-store';
import { showError } from '@workspace/sentry/utils/show-error';
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@workspace/ui/components/dialog';

interface GeneratedMedia {
  input: { name: string; ratio?: string };
  output: { id: string };
}

interface AgentsMediaProps {
  part: EveToolPart;
  onSave?: (id: string) => Promise<boolean>;
}

export function AgentsMedia({ part, onSave }: AgentsMediaProps) {
  const [saved, setSaved] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const { input, output } = part as unknown as GeneratedMedia;
  const isImage = part.name === 'generate_image';
  const isVideo = part.name === 'generate_video';
  const isAudio = !isImage && !isVideo; // Voices and Music
  const url = `/api/multimedia/${output.id}`;
  const style = { aspectRatio: input.ratio?.replace(':', '/') };

  // Without Cache, Since the Copy of the Page Can Not Be Read
  async function handleAttach() {
    const response = await fetch(url, { cache: 'no-store' });
    if (!response.ok) throw new Error(`File not loaded with ${response.status}`);
    const file = await response.blob();
    const extension = file.type.split('/')[1]!.replace('mpeg', 'mp3');

    // Attach File
    const { files, setFiles } = useAgentsStore.getState();
    setFiles([...files, new File([file], `${input.name}.${extension}`, { type: file.type })]);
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
    <Dialog onOpenChange={() => videoRef.current?.pause()}>
      <div className="flex flex-col gap-2">
        {isAudio && (
          <audio
            controls
            src={url}
            preload="metadata"
            aria-label={input.name}
            className="w-full"
          />
        )}
        {isVideo && (
          <video
            controls
            ref={videoRef}
            src={url}
            preload="metadata"
            aria-label={input.name}
            style={style}
            className="w-full rounded-xl border bg-muted"
          />
        )}
        {isImage && (
          <DialogTrigger className="cursor-zoom-in">
            <img
              src={url}
              alt={input.name}
              style={style}
              className="w-full rounded-xl border bg-muted object-cover"
            />
          </DialogTrigger>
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
              label="Save"
              disabled={saved}
              onClick={handleSave}
            >
              {saved ? <CheckIcon /> : <ImagePlusIcon />}
            </AgentsButton>
          )}
          {!isVideo && (
            <AgentsButton
              label="Attach"
              onClick={() => handleAttach().catch(showError)}
            >
              <PaperclipIcon />
            </AgentsButton>
          )}
          <AgentsButton
            asChild
            label="Open"
          >
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
            >
              <ExternalLinkIcon />
            </a>
          </AgentsButton>
          {(isImage || isVideo) && (
            <DialogTrigger asChild>
              <AgentsButton label="Expand">
                <ExpandIcon />
              </AgentsButton>
            </DialogTrigger>
          )}
        </div>
      </div>
      <DialogContent
        showCloseButton={false}
        className="w-max overflow-hidden p-0 sm:max-w-[90vw]"
      >
        <DialogTitle className="sr-only">{input.name}</DialogTitle>
        {isVideo ? (
          <video
            controls
            src={url}
            aria-label={input.name}
            className="max-h-[90vh]"
          />
        ) : (
          <img
            src={url}
            alt={input.name}
            className="max-h-[90vh]"
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
