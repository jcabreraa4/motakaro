import { ImageIcon } from 'lucide-react';

import type { Id } from '@workspace/backend/_generated/dataModel';
import type { PostData } from '@workspace/backend/schema';
import { Button } from '@workspace/ui/components/button';
import { MediaPicker } from '@workspace/ui/components/custom/media-picker';
import { Spinner } from '@workspace/ui/components/spinner';

import { useMedia } from '@/hooks/use-media';

const types = ['image/', 'video/', 'application/pdf'];

interface PostsAttachProps {
  post: PostData;
  onUpdate: (fileIds: Id<'multimedia'>[]) => void;
}

// Used by the Toolbar
export function PostsAttach({ post, onUpdate }: PostsAttachProps) {
  const media = useMedia(post.organizationId);

  return (
    <MediaPicker
      {...media}
      types={types}
      onSelect={(id) => onUpdate([...new Set([...post.fileIds, id as Id<'multimedia'>])])}
      renderTrigger={(isUploading) => (
        <Button
          size="icon-sm"
          variant="ghost"
          aria-label="Attach"
          disabled={isUploading}
        >
          {isUploading ? <Spinner /> : <ImageIcon />}
        </Button>
      )}
    />
  );
}
