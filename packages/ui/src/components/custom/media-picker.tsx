import { useRef, useState } from 'react';

import { CameraIcon, EyeOffIcon, FileTextIcon, PlayIcon, UploadIcon } from 'lucide-react';

import { Button } from '@workspace/ui/components/button';
import { LoadMore, type LoadMoreProps } from '@workspace/ui/components/custom/load-more';
import { TextTooltip } from '@workspace/ui/components/custom/text-tooltip';
import { Popover, PopoverContent, PopoverTrigger } from '@workspace/ui/components/popover';
import { cn } from '@workspace/ui/lib/utils';

export interface PickerFile {
  _id: string;
  name: string;
  type: string;
  url: string;
  hidden?: boolean; // Only in Admins
}

// Files of Each App
export interface PickerMedia {
  files?: PickerFile[];
  pages: LoadMoreProps;
  onOpen: () => void; // Load on First Opening
  onUpload: (file: File) => Promise<string | void>; // Without Id Is Not Selected
  onError: (error: unknown) => void;
}

interface MediaPickerProps extends PickerMedia {
  types?: string[]; // How They Start
  hasCamera?: boolean; // Only on Mobile
  onSelect: (id: string, type: string) => void;
  renderTrigger: (isUploading: boolean) => React.ReactNode;
}

// Others Show Their Name
function isMedia(type: string) {
  return type.startsWith('image/') || type.startsWith('video/');
}

// Upload or Choose
export function MediaPicker({ files, pages, types = ['image/', 'video/'], hasCamera, onOpen, onUpload, onError, onSelect, renderTrigger }: MediaPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const media = files?.filter(({ type }) => types.some((start) => type.startsWith(start))) ?? [];

  function handleOpen(value: boolean) {
    setOpen(value);
    if (value) onOpen();
  }

  function handleSelect(id: string, type: string) {
    onSelect(id, type);
    setOpen(false);
  }

  async function handleUpload(file?: File) {
    if (!file) return;
    setOpen(false);
    setIsUploading(true);
    await onUpload(file)
      .then((id) => id && onSelect(id, file.type))
      .catch(onError);
    setIsUploading(false);
  }

  return (
    <Popover
      open={open}
      onOpenChange={handleOpen}
    >
      <PopoverTrigger asChild>{renderTrigger(isUploading)}</PopoverTrigger>
      <PopoverContent
        align="start"
        onCloseAutoFocus={(e) => e.preventDefault()} // Keep Document Focus
        className="gap-1 p-1"
      >
        <input
          ref={inputRef}
          type="file"
          accept={types.map((type) => (type.endsWith('/') ? `${type}*` : type)).join(',')}
          onChange={(e) => handleUpload(e.target.files?.[0])}
          className="hidden"
        />
        {hasCamera && (
          <>
            <input
              ref={cameraRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={(e) => handleUpload(e.target.files?.[0])}
              className="hidden"
            />
            <Button
              variant="outline"
              onClick={() => cameraRef.current?.click()}
              className="xl:hidden"
            >
              <CameraIcon />
              Take Photo
            </Button>
          </>
        )}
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
                  onClick={() => handleSelect(_id, type)}
                  className={cn('relative overflow-hidden', isMedia(type) ? 'aspect-square h-auto p-0' : 'col-span-4 justify-start')}
                >
                  {type.startsWith('image/') ? (
                    <img
                      src={url}
                      alt={name}
                      loading="lazy"
                      className="size-full object-cover"
                    />
                  ) : type.startsWith('video/') ? (
                    <>
                      <video
                        src={url}
                        preload="metadata"
                        className="size-full object-cover"
                      />
                      <PlayIcon className="absolute bottom-1 left-1 rounded-sm bg-background p-0.5" />
                    </>
                  ) : (
                    <>
                      <FileTextIcon />
                      <span className="truncate">{name}</span>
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
