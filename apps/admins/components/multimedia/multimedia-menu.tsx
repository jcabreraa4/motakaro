import { useMutation } from 'convex/react';
import { DownloadIcon, LinkIcon, PenIcon, TrashIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { MediaFile } from '@workspace/backend/schema';
import { ActionsStar } from '@workspace/layout/components/actions-star';
import { ActionsItem } from '@workspace/ui/components/custom/actions-item';
import { ActionsMenu } from '@workspace/ui/components/custom/actions-menu';
import { ActionsOpen } from '@workspace/ui/components/custom/actions-open';
import { DropdownMenuSeparator } from '@workspace/ui/components/dropdown-menu';
import { copyString } from '@workspace/ui/lib/copy-string';

import { MultimediaRemove } from '@/components/multimedia/multimedia-remove';
import { MultimediaUpdate } from '@/components/multimedia/multimedia-update';
import { useDownload } from '@/hooks/use-download';
import { useRecordPath } from '@/hooks/use-record-path';

export function MultimediaMenu({ file }: { file: MediaFile }) {
  const getPath = useRecordPath();
  const updateFile = useMutation(api.multimedia.update);
  const downloadFile = useDownload();

  return (
    <ActionsMenu>
      <MultimediaUpdate file={file}>
        <ActionsItem
          icon={PenIcon}
          label="Update File"
          isKeptOpen
        />
      </MultimediaUpdate>
      <ActionsStar
        noun="File"
        isStarred={file.starred}
        onUpdate={(starred) => updateFile({ id: file._id, starred })}
      />
      <ActionsItem
        icon={DownloadIcon}
        label="Download File"
        onClick={() => downloadFile(file._id)}
      />
      {file.bucket === 'public' && (
        <ActionsItem
          icon={LinkIcon}
          label="Copy Link"
          onClick={() => copyString({ text: file.url, type: 'link' })}
        />
      )}
      <ActionsOpen path={getPath('multimedia', file)} />
      <DropdownMenuSeparator />
      <MultimediaRemove id={file._id}>
        <ActionsItem
          icon={TrashIcon}
          label="Delete File"
          isKeptOpen
        />
      </MultimediaRemove>
    </ActionsMenu>
  );
}
