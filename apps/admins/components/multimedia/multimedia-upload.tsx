import { useMemo, useState } from 'react';
import { useDropzone } from 'react-dropzone';

import { useUploadFile } from '@convex-dev/r2/react';
import { useMutation } from 'convex/react';
import { ConvexError } from 'convex/values';
import { Loader2Icon, PlusIcon, TrashIcon } from 'lucide-react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import { Id } from '@workspace/backend/_generated/dataModel';
import { getUploadError } from '@workspace/backend/uploads';
import { Button } from '@workspace/ui/components/button';
import { Carousel, CarouselContent, CarouselItem } from '@workspace/ui/components/carousel';
import { FileDropzone } from '@workspace/ui/components/custom/file-dropzone';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@workspace/ui/components/dialog';
import { Field, FieldContent, FieldDescription, FieldLabel } from '@workspace/ui/components/field';
import { Progress } from '@workspace/ui/components/progress';
import { Switch } from '@workspace/ui/components/switch';
import { cn } from '@workspace/ui/lib/utils';

import { MultimediaInfo } from '@/components/multimedia/multimedia-info';
import { MultimediaPreview } from '@/components/multimedia/multimedia-preview';

interface MultimediaUploadProps {
  organizationId?: Id<'organizations'>;
  onSuccess?: () => void;
  children: React.ReactNode;
}

export function MultimediaUpload({ organizationId, onSuccess, children }: MultimediaUploadProps) {
  const createFile = useMutation(api.multimedia.create);
  const uploadPublic = useUploadFile({
    generateUploadUrl: api.multimedia.sharedPublicUpload,
    syncMetadata: api.multimedia.sharedPublicSync
  });
  const uploadPrivate = useUploadFile({
    generateUploadUrl: api.multimedia.sharedPrivateUpload,
    syncMetadata: api.multimedia.sharedPrivateSync
  });

  const [open, setOpen] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [isPublic, setIsPublic] = useState(false);
  const [uploaded, setUploaded] = useState<number[]>([]);

  // Keep the previews from reloading on every progress update
  const previews = useMemo(() => files.map((file) => URL.createObjectURL(file)), [files]);

  const totalSize = files.reduce((total, file) => total + file.size, 0);
  const progress = totalSize ? Math.floor((uploaded.reduce((total, size) => total + size, 0) / totalSize) * 100) : 0;

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    multiple: true,
    disabled: loading,
    validator: (file) => {
      const message = getUploadError(file);
      return message ? { code: 'invalid-file', message } : null;
    },
    onDrop: (accepted, rejected) => {
      setFiles((prev) => [...prev, ...accepted]);
      rejected.forEach(({ file, errors }) => toast.error(`${file.name} was rejected. ${errors[0]?.message}.`));
    }
  });

  function handleOpen(value: boolean) {
    setOpen(value);
    if (!loading) setIsPublic(false);
  }

  async function handleUpload() {
    setLoading(true);
    setUploaded(files.map(() => 0));

    // Upload Files
    const results = await Promise.allSettled(
      files.map(async (file, index) => {
        // Browsers leave the type of unknown files empty
        const type = file.type || 'application/octet-stream';
        const uploadFile = isPublic ? uploadPublic : uploadPrivate;
        const key = await uploadFile(new File([file], file.name, { type }), {
          onProgress: ({ loaded }) => setUploaded((prev) => prev.map((size, position) => (position === index ? loaded : size)))
        });
        await createFile({ name: file.name, key, bucket: isPublic ? 'public' : 'private', type, size: file.size, organizationId });
      })
    );
    setLoading(false);

    // Show Uploaded
    const succeeded = results.filter((result) => result.status === 'fulfilled').length;
    if (succeeded > 0) toast.success(`${succeeded} file${succeeded > 1 ? 's' : ''} uploaded successfully.`);

    // Keep Failed
    const failed = results.find((result) => result.status === 'rejected');
    if (failed) {
      setFiles(files.filter((_, index) => results[index]?.status === 'rejected'));
      const reason = failed.reason instanceof ConvexError && typeof failed.reason.data === 'string' ? failed.reason.data : 'An internal error has occurred';
      toast.error(`${files.length - succeeded} file${files.length - succeeded > 1 ? 's' : ''} not uploaded. ${reason}.`);
      return;
    }

    // Close Dialog
    setFiles([]);
    setIsPublic(false);
    setOpen(false);
    onSuccess?.();
  }

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpen}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Upload Files</DialogTitle>
          <DialogDescription className="lg:hidden">Any file except html.</DialogDescription>
          <DialogDescription className="hidden lg:block">Upload any file except html, up to 2 GB each.</DialogDescription>
        </DialogHeader>
        {files.length !== 0 && (
          <div className={cn('cursor-pointer overflow-hidden', files.length === 1 && 'pointer-events-none')}>
            <Carousel>
              <CarouselContent>
                {files.map((file, index) => (
                  <CarouselItem key={index}>
                    <div className="flex flex-col gap-5">
                      <MultimediaPreview
                        src={previews[index]!}
                        type={file.type}
                      />
                      <MultimediaInfo
                        name={file.name}
                        size={file.size}
                        type={file.type}
                      />
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
            </Carousel>
          </div>
        )}
        <FileDropzone
          isDragActive={isDragActive}
          getRootProps={getRootProps}
          getInputProps={getInputProps}
          className={cn(files.length !== 0 && 'hidden')}
        />
        <Field
          orientation="horizontal"
          data-disabled={loading}
        >
          <FieldContent>
            <FieldLabel htmlFor="public">Public</FieldLabel>
            <FieldDescription>{isPublic ? 'Anyone with the link can open it without signing in.' : 'Private, only visible after signing in.'}</FieldDescription>
          </FieldContent>
          <Switch
            id="public"
            disabled={loading}
            checked={isPublic}
            onCheckedChange={setIsPublic}
          />
        </Field>
        {loading && (
          <Progress
            value={progress}
            aria-label="Upload progress"
          />
        )}
        {files.length !== 0 && (
          <DialogFooter className="flex-row">
            {loading ? (
              <Button
                disabled
                variant="default"
                className="w-full"
              >
                <Loader2Icon className="animate-spin" />
                Uploading {progress}%
              </Button>
            ) : (
              <>
                <Button
                  onClick={handleUpload}
                  className="flex-1"
                >
                  <PlusIcon />
                  Upload {files.length} File{files.length > 1 ? 's' : ''}
                </Button>
                <Button
                  onClick={() => setFiles([])}
                  className="flex-1"
                >
                  <TrashIcon />
                  Remove All
                </Button>
              </>
            )}
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
