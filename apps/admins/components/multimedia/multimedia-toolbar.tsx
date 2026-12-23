import type { Route } from 'next';
import { useRouter } from 'next/navigation';

import { DownloadIcon, PenIcon, TrashIcon } from 'lucide-react';

import type { MediaFile } from '@workspace/backend/schema';
import { Button } from '@workspace/ui/components/button';

import { MultimediaRemove } from '@/components/multimedia/multimedia-remove';
import { MultimediaUpdate } from '@/components/multimedia/multimedia-update';
import { useDownload } from '@/hooks/use-download';
import { useLocation } from '@/hooks/use-location';

export function MultimediaToolbar({ file }: { file: MediaFile }) {
  const { push } = useRouter();
  const { base } = useLocation();
  const downloadFile = useDownload();

  return (
    <section className="flex gap-3">
      <MultimediaUpdate file={file}>
        <Button variant="outline">
          <PenIcon />
          Update
        </Button>
      </MultimediaUpdate>
      <MultimediaRemove
        id={file._id}
        onSuccess={() => push(`${base}/multimedia` as Route)}
      >
        <Button variant="outline">
          <TrashIcon />
          Delete
        </Button>
      </MultimediaRemove>
      <Button
        variant="outline"
        onClick={() => downloadFile(file._id)}
      >
        <DownloadIcon />
        Download
      </Button>
    </section>
  );
}
