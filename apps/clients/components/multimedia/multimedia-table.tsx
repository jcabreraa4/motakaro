import { FastLink } from '@fast-link/next';

import type { MediaFile } from '@workspace/backend/schema';

import { MultimediaInfo } from '@/components/multimedia/multimedia-info';
import { MultimediaMenu } from '@/components/multimedia/multimedia-menu';
import { MultimediaPreview } from '@/components/multimedia/multimedia-preview';

function MultimediaItem({ file }: { file: MediaFile }) {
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
        <MultimediaMenu file={file} />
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
