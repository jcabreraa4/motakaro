import type { Route } from 'next';

import { FastLink } from '@fast-link/next';

import type { MediaFile } from '@workspace/backend/schema';
import { MultimediaInfo } from '@workspace/multimedia/components/multimedia-info';
import { MultimediaPreview } from '@workspace/multimedia/components/multimedia-preview';
import { DataGrid } from '@workspace/ui/components/custom/data-grid';
import type { LoadMoreProps } from '@workspace/ui/components/custom/load-more';

import { MultimediaMenu } from '@/components/multimedia/multimedia-menu';
import { useLocation } from '@/hooks/use-location';

function MultimediaItem({ file }: { file: MediaFile }) {
  const { base } = useLocation();

  return (
    <div className="flex flex-col gap-4">
      <FastLink href={`${base}/multimedia/${file._id}` as Route}>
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
          isStarred={file.starred}
          className="flex-1"
        />
        <MultimediaMenu file={file} />
      </div>
    </div>
  );
}

export function MultimediaGrid({ multimedia, pages }: { multimedia: MediaFile[]; pages: LoadMoreProps }) {
  return (
    <DataGrid
      records={multimedia}
      pages={pages}
      isStarred={(file) => file.starred}
      renderItem={(file) => <MultimediaItem file={file} />}
    />
  );
}
