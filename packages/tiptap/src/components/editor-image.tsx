import { useState } from 'react';

import { EyeOffIcon, ImageIcon } from 'lucide-react';

import { useTiptap } from '@workspace/tiptap/hooks/use-tiptap';
import { Button } from '@workspace/ui/components/button';
import { Input } from '@workspace/ui/components/input';
import { Popover, PopoverContent, PopoverTrigger } from '@workspace/ui/components/popover';

export interface EditorImageFile {
  id: string;
  name: string;
  src: string; // Saved in the Document
  preview: string;
  hidden?: boolean; // Not in the Library of the Clients
}

interface EditorImageProps {
  images?: EditorImageFile[];
  onOpen?: () => void;
}

export function EditorImage({ images = [], onOpen }: EditorImageProps) {
  const { insertImage } = useTiptap();

  const [open, setOpen] = useState(false);
  const [value, setValue] = useState('');

  function handleOpen(value: boolean) {
    setOpen(value);
    if (value) onOpen?.();
  }

  function handleInsert(src: string) {
    if (!src.trim()) return;
    insertImage({ src });
    setValue('');
    setOpen(false);
  }

  return (
    <Popover
      open={open}
      onOpenChange={handleOpen}
    >
      <PopoverTrigger asChild>
        <Button
          size="icon"
          variant="ghost"
        >
          <ImageIcon />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        onCloseAutoFocus={(e) => e.preventDefault()} // Keeps the Focus in the Document
        className="gap-1 p-1"
      >
        <div className="flex gap-1">
          <Input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="https://image.png"
          />
          <Button onClick={() => handleInsert(value)}>Insert</Button>
        </div>
        {images.length !== 0 && (
          <div className="grid max-h-53 grid-cols-4 gap-1 overflow-y-auto">
            {images.map((image) => (
              <Button
                key={image.id}
                variant="outline"
                title={image.hidden ? `${image.name} (Clients Will See It Here)` : image.name}
                onClick={() => handleInsert(image.src)}
                className="relative aspect-square h-auto overflow-hidden p-0"
              >
                <img
                  src={image.preview}
                  alt={image.name}
                  loading="lazy"
                  className="size-full object-cover"
                />
                {image.hidden && <EyeOffIcon className="absolute right-1 bottom-1 rounded-sm bg-background p-0.5" />}
              </Button>
            ))}
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
