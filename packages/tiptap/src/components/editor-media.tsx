import { useRef, useState } from 'react';

import { EyeOffIcon, ImageIcon, PlayIcon, UploadIcon } from 'lucide-react';

import { useTiptap } from '@workspace/tiptap/hooks/use-tiptap';
import { Button } from '@workspace/ui/components/button';
import { LoadMore, type LoadMoreProps } from '@workspace/ui/components/custom/load-more';
import { TextTooltip } from '@workspace/ui/components/custom/text-tooltip';
import { Popover, PopoverContent, PopoverTrigger } from '@workspace/ui/components/popover';
import { Spinner } from '@workspace/ui/components/spinner';

export interface EditorMediaFile {
  _id: string;
  name: string;
  type: string;
  url: string;
  hidden?: boolean; // Not in the Library of the Clients
}

export interface EditorMediaProps {
  files?: EditorMediaFile[];
  pages: LoadMoreProps;
  onOpen: () => void; // Loads the Files on the First Opening
  onUpload: (file: File) => Promise<string>;
  onError: (error: unknown) => void;
}

export function EditorMedia({ files, pages, onOpen, onUpload, onError }: EditorMediaProps) {
  const { insertMedia } = useTiptap();

  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [uploading, setUploading] = useState(false);

  const media = files?.filter((file) => /^(image|video)\//.test(file.type)) ?? [];

  function handleOpen(value: boolean) {
    setOpen(value);
    if (value) onOpen();
  }

  function handleInsert(id: string, type: string) {
    insertMedia({ id, type });
    setOpen(false);
  }

  async function handleUpload(file?: File) {
    if (!file) return;
    setOpen(false);
    setUploading(true);
    await onUpload(file)
      .then((id) => insertMedia({ id, type: file.type }))
      .catch(onError);
    setUploading(false);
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
          disabled={uploading}
        >
          {uploading ? <Spinner /> : <ImageIcon />}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        onCloseAutoFocus={(e) => e.preventDefault()} // Keeps the Focus in the Document
        className="gap-1 p-1"
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*,video/*"
          onChange={(e) => handleUpload(e.target.files?.[0])}
          className="hidden"
        />
        <Button
          variant="outline"
          onClick={() => inputRef.current?.click()}
        >
          <UploadIcon />
          Upload File
        </Button>
        {(media.length !== 0 || (files && pages.hasMore)) && (
          <div className="grid max-h-53 grid-cols-4 gap-1 overflow-y-auto">
            {media.map(({ _id, name, type, url, hidden }) => (
              <TextTooltip
                key={_id}
                text={hidden ? `${name} (Clients Will See It Here)` : name}
              >
                <Button
                  variant="outline"
                  aria-label={name}
                  onClick={() => handleInsert(_id, type)}
                  className="relative aspect-square h-auto overflow-hidden p-0"
                >
                  {type.startsWith('image') ? (
                    <img
                      src={url}
                      alt={name}
                      loading="lazy"
                      className="size-full object-cover"
                    />
                  ) : (
                    <>
                      <video
                        src={url}
                        preload="metadata"
                        className="size-full object-cover"
                      />
                      <PlayIcon className="absolute bottom-1 left-1 rounded-sm bg-background p-0.5" />
                    </>
                  )}
                  {hidden && <EyeOffIcon className="absolute right-1 bottom-1 rounded-sm bg-background p-0.5" />}
                </Button>
              </TextTooltip>
            ))}
            <LoadMore
              {...pages}
              className="col-span-4"
            />
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
