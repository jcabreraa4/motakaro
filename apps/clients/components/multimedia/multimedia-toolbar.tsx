import { useRouter } from 'next/navigation';

import { format } from 'date-fns';
import { DownloadIcon, PenIcon, TrashIcon } from 'lucide-react';

import type { ClientMediaFile } from '@workspace/backend/schema';
import { stringifySize } from '@workspace/render/utils/stringify-size';
import { ToolbarButton } from '@workspace/ui/components/custom/toolbar';

import { MultimediaRemove } from '@/components/multimedia/multimedia-remove';
import { MultimediaUpdate } from '@/components/multimedia/multimedia-update';
import { useDownload } from '@/hooks/use-download';

export function MultimediaToolbar({ file }: { file: ClientMediaFile }) {
  const { push } = useRouter();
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
        onSuccess={() => push('/multimedia')}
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
