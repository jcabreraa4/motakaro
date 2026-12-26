import { FastLink } from '@fast-link/next';
import { useMutation } from 'convex/react';
import { DownloadIcon, ExternalLinkIcon, PenIcon, StarIcon, StarOffIcon, TrashIcon } from 'lucide-react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { MediaFile } from '@workspace/backend/schema';
import { showError } from '@workspace/sentry/utils/show-error';
import { ActionsMenu } from '@workspace/ui/components/custom/actions-menu';
import { DropdownMenuItem, DropdownMenuSeparator } from '@workspace/ui/components/dropdown-menu';

import { MultimediaInfo } from '@/components/multimedia/multimedia-info';
import { MultimediaPreview } from '@/components/multimedia/multimedia-preview';
import { MultimediaRemove } from '@/components/multimedia/multimedia-remove';
import { MultimediaUpdate } from '@/components/multimedia/multimedia-update';
import { useDownload } from '@/hooks/use-download';

function MultimediaItem({ file }: { file: MediaFile }) {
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
    <div className="flex flex-col gap-4">
      <FastLink href={`/multimedia/${file._id}`}>
        <MultimediaPreview
          src={file.url!}
          type={file.type}
        />
      </FastLink>
      <div className="flex items-start gap-3">
        <MultimediaInfo
          name={file.name}
          size={file.size}
          type={file.type}
          isPublic={file.bucket === 'public'}
          isStarred={file.clientStarred}
          className="flex-1"
        />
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
      </div>
    </div>
  );
}

export function MultimediaTable({ multimedia }: { multimedia: MediaFile[] }) {
  const starredFiles = multimedia.filter((file) => file.clientStarred);
  const nonStarredFiles = multimedia.filter((file) => !file.clientStarred);

  return (
    <section className="@container flex min-h-0 flex-1 flex-col gap-8 overflow-y-auto">
      {starredFiles.length != 0 && (
        <div className="grid grid-flow-row grid-cols-1 gap-8 @lg:grid-cols-2 @4xl:grid-cols-3 @6xl:grid-cols-4">
          {starredFiles.map((file) => (
            <MultimediaItem
              key={file._id}
              file={file}
            />
          ))}
        </div>
      )}
      {nonStarredFiles.length != 0 && (
        <div className="grid grid-flow-row grid-cols-1 gap-8 @lg:grid-cols-2 @4xl:grid-cols-3 @6xl:grid-cols-4">
          {nonStarredFiles.map((file) => (
            <MultimediaItem
              key={file._id}
              file={file}
            />
          ))}
        </div>
      )}
      <div className="py-0.5 lg:hidden" />
    </section>
  );
}
