import { useState } from 'react';

import type { EveToolPart } from 'eve/react';
import { CheckIcon, DownloadIcon, ImagePlusIcon } from 'lucide-react';
import { toast } from 'sonner';

import { showError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';

interface GeneratedImage {
  input: { name: string; ratio: string };
  output: { id: string };
}

interface AgentsImageProps {
  part: EveToolPart;
  onSave?: (id: string) => Promise<boolean>;
}

export function AgentsImage({ part, onSave }: AgentsImageProps) {
  const [saved, setSaved] = useState(false);

  const { input, output } = part as unknown as GeneratedImage;
  const url = `/api/multimedia/${output.id}`;

  function handleSave() {
    onSave?.(output.id)
      .then((added) => {
        setSaved(true);
        toast.success(added ? 'Image saved successfully.' : 'Image already saved.');
      })
      .catch(showError);
  }

  return (
    <div className="flex flex-col gap-2">
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
      >
        <img
          src={url}
          alt={input.name}
          style={{ aspectRatio: input.ratio.replace(':', '/') }}
          className="w-full rounded-xl border bg-muted object-cover"
        />
      </a>
      <div className="-ml-2 flex gap-1">
        <Button
          asChild
          size="icon-sm"
          variant="ghost"
        >
          <a
            href={`${url}/download`}
            title="Download"
            aria-label="Download"
          >
            <DownloadIcon />
          </a>
        </Button>
        {onSave && (
          <Button
            size="icon-sm"
            variant="ghost"
            title="Save to Multimedia"
            aria-label="Save to Multimedia"
            disabled={saved}
            onClick={handleSave}
          >
            {saved ? <CheckIcon /> : <ImagePlusIcon />}
          </Button>
        )}
      </div>
    </div>
  );
}
