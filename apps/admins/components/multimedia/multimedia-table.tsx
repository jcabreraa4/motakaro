import type { Route } from 'next';

import { FastLink } from '@fast-link/next';
import { useMutation } from 'convex/react';
import { DownloadIcon, ExpandIcon, LucideIcon, PenIcon, StarIcon, TrashIcon } from 'lucide-react';
import { toast } from 'sonner';

import { useAgents } from '@workspace/agents/hooks/use-agents';
import { api } from '@workspace/backend/_generated/api';
import type { MediaFile } from '@workspace/backend/schema';
import { Button } from '@workspace/ui/components/button';
import { cn } from '@workspace/ui/lib/utils';

import { MultimediaInfo } from '@/components/multimedia/multimedia-info';
import { MultimediaPreview } from '@/components/multimedia/multimedia-preview';
import { MultimediaRemove } from '@/components/multimedia/multimedia-remove';
import { MultimediaUpdate } from '@/components/multimedia/multimedia-update';
import { useDownload } from '@/hooks/use-download';
import { useLocation } from '@/hooks/use-location';

interface ItemButtonProps {
  icon: LucideIcon;
  onClick?: () => void;
  isActive?: boolean;
}

function ItemButton({ icon: Icon, onClick, isActive }: ItemButtonProps) {
  return (
    <Button
      onClick={onClick}
      variant={isActive ? 'default' : 'outline'}
      className="cursor-pointer"
    >
      <Icon />
    </Button>
  );
}

function MultimediaItem({ file }: { file: MediaFile }) {
  const updateFile = useMutation(api.multimedia.update);
  const downloadFile = useDownload();
  const { base } = useLocation();

  function handleUpdate() {
    updateFile({ id: file._id, starred: !file.starred })
      .then(() => toast.success(file.starred ? 'File unstarred successfully.' : 'File starred successfully.'))
      .catch(() => toast.error('An internal error has occurred.'));
  }

  return (
    <div
      key={file._id}
      className="flex flex-col gap-5"
    >
      <FastLink href={`${base}/multimedia/${file._id}` as Route}>
        <MultimediaPreview
          src={file.url!}
          type={file.type}
        />
      </FastLink>
      <MultimediaInfo
        name={file.name}
        size={file.size}
        type={file.type}
      />
      <div className="flex gap-3">
        <ItemButton
          icon={StarIcon}
          onClick={handleUpdate}
          isActive={file.starred}
        />
        <ItemButton
          icon={DownloadIcon}
          onClick={() => downloadFile(file._id)}
        />
        <MultimediaUpdate file={file}>
          <ItemButton icon={PenIcon} />
        </MultimediaUpdate>
        <MultimediaRemove id={file._id}>
          <ItemButton icon={TrashIcon} />
        </MultimediaRemove>
        <FastLink href={`${base}/multimedia/${file._id}` as Route}>
          <ItemButton icon={ExpandIcon} />
        </FastLink>
      </div>
    </div>
  );
}

export function MultimediaTable({ multimedia }: { multimedia: MediaFile[] }) {
  const { open } = useAgents();

  const starredFiles = multimedia.filter((file) => file.starred);
  const nonStarredFiles = multimedia!.filter((file) => !file.starred);

  return (
    <section className="flex min-h-0 flex-1 flex-col gap-8 overflow-y-auto">
      {starredFiles.length != 0 && (
        <div className={cn('grid grid-flow-row grid-cols-1 gap-8 lg:grid-cols-2 xl:grid-cols-3', open ? '2xl:grid-cols-3' : '2xl:grid-cols-4')}>
          {starredFiles.map((file) => (
            <MultimediaItem
              key={file._id}
              file={file}
            />
          ))}
        </div>
      )}
      {nonStarredFiles.length != 0 && (
        <div className={cn('grid grid-flow-row grid-cols-1 gap-8 lg:grid-cols-2 xl:grid-cols-3', open ? '2xl:grid-cols-3' : '2xl:grid-cols-4')}>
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
