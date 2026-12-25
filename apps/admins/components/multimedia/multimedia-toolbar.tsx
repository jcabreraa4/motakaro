import type { Route } from 'next';
import { useRouter } from 'next/navigation';

import { format } from 'date-fns';
import { DownloadIcon, PenIcon, TrashIcon } from 'lucide-react';

import type { MediaFile } from '@workspace/backend/schema';
import { stringifySize } from '@workspace/render/utils/stringify-size';
import { ToolbarButton } from '@workspace/ui/components/custom/toolbar';

import { MultimediaRemove } from '@/components/multimedia/multimedia-remove';
import { MultimediaUpdate } from '@/components/multimedia/multimedia-update';
import { useDownload } from '@/hooks/use-download';
import { useLocation } from '@/hooks/use-location';

export function MultimediaToolbar({ file }: { file: MediaFile }) {
  const { push } = useRouter();
  const { base } = useLocation();
  const downloadFile = useDownload();

  return (
    <section className="flex items-center gap-1">
      <MultimediaUpdate file={file}>
        <ToolbarButton
          icon={PenIcon}
          label="Update"
        />
      </MultimediaUpdate>
      <MultimediaRemove
        id={file._id}
        onSuccess={() => push(`${base}/multimedia` as Route)}
      >
        <ToolbarButton
          icon={TrashIcon}
          label="Delete"
        />
      </MultimediaRemove>
      <ToolbarButton
        icon={DownloadIcon}
        label="Download"
        onClick={() => downloadFile(file._id)}
      />
      <p className="ml-auto truncate text-sm text-muted-foreground">
        {stringifySize(file.size)} · {format(new Date(file._creationTime), 'MMM dd, yyyy')}
      </p>
    </section>
  );
}
