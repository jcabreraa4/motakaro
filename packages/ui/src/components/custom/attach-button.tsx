import { type ChangeEvent, useRef } from 'react';

import { CameraIcon, PlusIcon, UploadIcon } from 'lucide-react';

import { PhotoInput } from '@workspace/ui/components/custom/photo-input';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@workspace/ui/components/dropdown-menu';
import { InputGroupButton } from '@workspace/ui/components/input-group';

interface AttachButtonProps {
  types: string[];
  onSelect: (files: File[]) => void;
}

// Camera Only on Mobile
export function AttachButton({ types, onSelect }: AttachButtonProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const photoRef = useRef<HTMLInputElement>(null);

  function handleFiles(e: ChangeEvent<HTMLInputElement>) {
    onSelect(Array.from(e.target.files ?? []));
    e.target.value = ''; // Allows the Same One
  }

  return (
    <>
      <input
        multiple
        ref={fileRef}
        type="file"
        accept={types.join(',')}
        onChange={handleFiles}
        className="hidden"
      />
      <PhotoInput
        ref={photoRef}
        onPhoto={(photo) => onSelect([photo])}
      />
      <InputGroupButton
        size="icon-sm"
        variant="outline"
        aria-label="Attach Files"
        className="hidden xl:flex"
        onClick={() => fileRef.current?.click()}
      >
        <PlusIcon />
      </InputGroupButton>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <InputGroupButton
            size="icon-sm"
            variant="outline"
            aria-label="Attach Files"
            className="xl:hidden"
          >
            <PlusIcon />
          </InputGroupButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="start"
          className="w-fit"
        >
          <DropdownMenuItem onClick={() => photoRef.current?.click()}>
            <CameraIcon />
            Take Photo
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => fileRef.current?.click()}>
            <UploadIcon />
            Upload File
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
