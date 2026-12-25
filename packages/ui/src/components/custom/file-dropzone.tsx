import { DropzoneInputProps, DropzoneRootProps } from 'react-dropzone';

import { UploadCloud } from 'lucide-react';

import { cn } from '@workspace/ui/lib/utils';

interface FileDropzoneProps {
  getRootProps: (props?: DropzoneRootProps) => DropzoneRootProps;
  getInputProps: (props?: DropzoneInputProps) => DropzoneInputProps;
  isDragActive: boolean;
  className?: string;
}

export function FileDropzone({ getRootProps, getInputProps, isDragActive, className }: FileDropzoneProps) {
  return (
    <div
      {...getRootProps({ role: 'button', tabIndex: 0 })}
      className={cn('flex cursor-pointer flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed p-6 text-center', isDragActive ? 'border-primary bg-primary/5' : 'border-border', className)}
    >
      <input
        {...getInputProps()}
        className="hidden"
      />
      <UploadCloud className="size-6 text-muted-foreground" />
      <p className="text-sm text-muted-foreground">Drag and drop, or click to select files</p>
    </div>
  );
}
