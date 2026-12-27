import { useMutation } from 'convex/react';
import { DownloadIcon, ExternalLinkIcon, PenIcon, StarIcon, StarOffIcon, TrashIcon } from 'lucide-react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { MediaFile } from '@workspace/backend/schema';
import { showError } from '@workspace/sentry/utils/show-error';
import { ActionsMenu } from '@workspace/ui/components/custom/actions-menu';
import { DropdownMenuItem, DropdownMenuSeparator } from '@workspace/ui/components/dropdown-menu';

import { MultimediaRemove } from '@/components/multimedia/multimedia-remove';
import { MultimediaUpdate } from '@/components/multimedia/multimedia-update';
import { useDownload } from '@/hooks/use-download';

export function MultimediaMenu({ file }: { file: MediaFile }) {
  const updateFile = useMutation(api.multimedia.clientUpdate);
  const downloadFile = useDownload();

  function openExternally() {
    window.open(`/multimedia/${file._id}`, '_blank');
  }

  function handleUpdate() {
    updateFile({ id: file._id, clientStarred: !file.clientStarred })
      .then(() => toast.success(file.clientStarred ? 'File unstarred successfully.' : 'File starred successfully.'))
      .catch(showError);
  }

  return (
    <ActionsMenu>
      <MultimediaUpdate file={file}>
        <DropdownMenuItem
          className="cursor-pointer"
          onSelect={(e) => e.preventDefault()}
        >
          <PenIcon />
          Update File
        </DropdownMenuItem>
      </MultimediaUpdate>
      <DropdownMenuItem
        className="cursor-pointer"
        onSelect={(e) => {
          e.preventDefault();
          handleUpdate();
        }}
      >
        {file.clientStarred ? <StarOffIcon /> : <StarIcon />}
        {file.clientStarred ? 'Unmark as Favorite' : 'Mark as Favorite'}
      </DropdownMenuItem>
      <DropdownMenuItem
        onClick={() => downloadFile(file._id)}
        className="cursor-pointer"
      >
        <DownloadIcon />
        Download File
      </DropdownMenuItem>
      <DropdownMenuItem
        onClick={openExternally}
        className="cursor-pointer"
      >
        <ExternalLinkIcon />
        Open in a new Tab
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <MultimediaRemove id={file._id}>
        <DropdownMenuItem
          className="cursor-pointer"
          onSelect={(e) => e.preventDefault()}
        >
          <TrashIcon />
          Delete File
        </DropdownMenuItem>
      </MultimediaRemove>
    </ActionsMenu>
  );
}
