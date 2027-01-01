import { PlusIcon, XIcon } from 'lucide-react';

import type { Id } from '@workspace/backend/_generated/dataModel';
import type { PostData } from '@workspace/backend/schema';
import { MultimediaPreview } from '@workspace/multimedia/components/multimedia-preview';
import { Button } from '@workspace/ui/components/button';
import { EmptyText } from '@workspace/ui/components/custom/empty-text';
import { MediaPicker } from '@workspace/ui/components/custom/media-picker';
import { TitledSection } from '@workspace/ui/components/custom/titled-section';
import { Spinner } from '@workspace/ui/components/spinner';

import { useMedia } from '@/hooks/use-media';

const types = ['image/', 'video/', 'application/pdf'];

interface PostsFilesProps {
  post: PostData;
  onUpdate: (fileIds: Id<'multimedia'>[]) => void;
}

export function PostsFiles({ post, onUpdate }: PostsFilesProps) {
  const media = useMedia(post.organizationId);

  return (
    <TitledSection
      title="Files"
      action={
        <MediaPicker
          {...media}
          types={types}
          onSelect={(id) => onUpdate([...new Set([...post.fileIds, id as Id<'multimedia'>])])}
          renderTrigger={(isUploading) => (
            <Button
              variant="ghost"
              size="sm"
              disabled={isUploading}
            >
              {isUploading ? <Spinner /> : <PlusIcon />}
              Add File
            </Button>
          )}
        />
      }
    >
      {post.files.length === 0 && <EmptyText noun="files" />}
      <div className="grid grid-cols-2 gap-3 @5xl:grid-cols-3">
        {post.files.map((file) => (
          <div
            key={file._id}
            className="relative"
          >
            <MultimediaPreview
              src={file.url}
              type={file.type}
            />
            <Button
              size="icon-sm"
              variant="secondary"
              aria-label={`Remove ${file.name}`}
              onClick={() => onUpdate(post.fileIds.filter((id) => id !== file._id))}
              className="absolute top-2 right-2"
            >
              <XIcon />
            </Button>
          </div>
        ))}
      </div>
    </TitledSection>
  );
}
