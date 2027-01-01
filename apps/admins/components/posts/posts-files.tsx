import { XIcon } from 'lucide-react';

import type { Id } from '@workspace/backend/_generated/dataModel';
import type { PostData } from '@workspace/backend/schema';
import { MultimediaPreview } from '@workspace/multimedia/components/multimedia-preview';
import { Button } from '@workspace/ui/components/button';

interface PostsFilesProps {
  post: PostData;
  onUpdate: (fileIds: Id<'multimedia'>[]) => void;
}

// Below the Text
export function PostsFiles({ post, onUpdate }: PostsFilesProps) {
  if (!post.files.length) return null;

  return (
    <div className="grid grid-cols-2 gap-2 p-2.5 pt-0 @5xl:grid-cols-3">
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
  );
}
