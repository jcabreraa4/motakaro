import { FastLink } from '@fast-link/next';

import type { ClientMediaFile } from '@workspace/backend/schema';
import { MultimediaInfo } from '@workspace/multimedia/components/multimedia-info';
import { MultimediaPreview } from '@workspace/multimedia/components/multimedia-preview';
import { DataGrid } from '@workspace/ui/components/custom/data-grid';
import type { LoadMoreProps } from '@workspace/ui/components/custom/load-more';

import { MultimediaMenu } from '@/components/multimedia/multimedia-menu';

function MultimediaItem({ file }: { file: ClientMediaFile }) {
  return (
    <div className="flex flex-col gap-4">
      <FastLink href={`/multimedia/${file._id}`}>
        <MultimediaPreview
          src={file.url}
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
        <MultimediaMenu file={file} />
      </div>
    </div>
  );
}

export function MultimediaGrid({ multimedia, pages }: { multimedia: ClientMediaFile[]; pages: LoadMoreProps }) {
  return (
    <DataGrid
      records={multimedia}
      pages={pages}
      isStarred={(file) => file.clientStarred}
      renderItem={(file) => <MultimediaItem file={file} />}
    />
  );
}
