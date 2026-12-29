import { ImageIcon } from 'lucide-react';

import { useTiptap } from '@workspace/tiptap/hooks/use-tiptap';
import { Button } from '@workspace/ui/components/button';
import { MediaPicker, type PickerMedia } from '@workspace/ui/components/custom/media-picker';
import { Spinner } from '@workspace/ui/components/spinner';

export function EditorMedia(media: PickerMedia) {
  const { insertMedia } = useTiptap();

  return (
    <MediaPicker
      {...media}
      onSelect={(id, type) => insertMedia({ id, type })}
      renderTrigger={(isUploading) => (
        <Button
          size="icon"
          variant="ghost"
          disabled={isUploading}
        >
          {isUploading ? <Spinner /> : <ImageIcon />}
        </Button>
      )}
    />
  );
}
