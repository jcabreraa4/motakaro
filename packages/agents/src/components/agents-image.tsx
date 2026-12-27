import type { EveToolPart } from 'eve/react';
import { DownloadIcon } from 'lucide-react';

import { Button } from '@workspace/ui/components/button';

interface GeneratedImage {
  input: { name: string; ratio: string };
  output: { id: string };
}

export function AgentsImage({ part }: { part: EveToolPart }) {
  const { input, output } = part as unknown as GeneratedImage;
  const url = `/api/multimedia/${output.id}`;

  return (
    <div className="relative">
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
      <Button
        asChild
        size="icon-sm"
        variant="secondary"
        className="absolute top-2 right-2"
      >
        <a
          href={`${url}/download`}
          title="Download"
          aria-label="Download"
        >
          <DownloadIcon />
        </a>
      </Button>
    </div>
  );
}
