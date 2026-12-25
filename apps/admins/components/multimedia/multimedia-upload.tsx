import { useState } from 'react';
import { useDropzone } from 'react-dropzone';

import { useUploadFile } from '@convex-dev/r2/react';
import { captureException } from '@sentry/nextjs';
import { useMutation } from 'convex/react';
import { ConvexError } from 'convex/values';
import { Loader2Icon, PlusIcon, TrashIcon } from 'lucide-react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import { Id } from '@workspace/backend/_generated/dataModel';
import { getUploadError } from '@workspace/backend/uploads';
import { RenderUpload, type UploadItem } from '@workspace/render/components/render-upload';
import { Button } from '@workspace/ui/components/button';
import { FileDropzone } from '@workspace/ui/components/custom/file-dropzone';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@workspace/ui/components/dialog';
import { Field, FieldContent, FieldDescription, FieldLabel } from '@workspace/ui/components/field';
import { Switch } from '@workspace/ui/components/switch';
import { cn } from '@workspace/ui/lib/utils';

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
  const [items, setItems] = useState<UploadItem[]>([]);
  const [loading, setLoading] = useState(false);

  const publicItems = items.filter((item) => item.isPublic).length;
  const allPublic = items.length !== 0 && publicItems === items.length;

  const totalSize = items.reduce((total, item) => total + item.file.size, 0);
  const progress = totalSize ? Math.min(Math.floor((items.reduce((total, item) => total + item.loaded, 0) / totalSize) * 100), 100) : 0;

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    multiple: true,
    disabled: loading,
    validator: (file) => {
      const message = getUploadError(file);
      return message ? { code: 'invalid-file', message } : null;
    },
    onDrop: (accepted, rejected) => {
      const added = accepted.map((file) => ({ url: URL.createObjectURL(file), file, isPublic: false, state: 'ready' as const, loaded: 0 }));
      setItems((prev) => [...prev, ...added]);
      rejected.forEach(({ file, errors }) => toast.error(`${file.name} was rejected. ${errors[0]?.message}.`));
    }
  });

  function handleOpen(value: boolean) {
    setOpen(value);
    if (!loading) handlePublic(false);
  }

  function handlePublic(isPublic: boolean) {
    setItems((prev) => prev.map((item) => ({ ...item, isPublic })));
  }

  function updateItem(url: string, changes: Partial<UploadItem>) {
    setItems((prev) => prev.map((item) => (item.url === url ? { ...item, ...changes } : item)));
  }

  async function uploadItem({ url, file, isPublic }: UploadItem) {
    updateItem(url, { state: 'uploading', loaded: 0, error: undefined });
    try {
      // Browsers leave the type of unknown files empty
      const type = file.type || 'application/octet-stream';
      const uploadFile = isPublic ? uploadPublic : uploadPrivate;
      const key = await uploadFile(new File([file], file.name, { type }), {
        onProgress: ({ loaded }) => updateItem(url, { loaded })
      });
      await createFile({ name: file.name, key, bucket: isPublic ? 'public' : 'private', type, size: file.size, organizationId });
      updateItem(url, { state: 'done', loaded: file.size });
      return true;
    } catch (error) {
      // Expected Errors Explain What Happened
      const message = error instanceof ConvexError && typeof error.data === 'string' ? error.data : null;
      if (!message) captureException(error);
      updateItem(url, { state: 'error', loaded: 0, error: message ?? 'Something went wrong' });
      return false;
    }
  }

  async function handleUpload() {
    setLoading(true);
    const results = await Promise.all(items.map(uploadItem));
    setLoading(false);

    // Show Uploaded
    const succeeded = results.filter(Boolean).length;
    if (succeeded > 0) toast.success(`${succeeded} file${succeeded > 1 ? 's' : ''} uploaded successfully.`);

    // Keep Failed
    const failed = items.length - succeeded;
    setItems((prev) => prev.filter((item) => item.state === 'error'));
    if (failed > 0) {
      toast.error(`${failed} file${failed > 1 ? 's' : ''} not uploaded.`);
      return;
    }

    // Close Dialog
    setOpen(false);
    onSuccess?.();
  }

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpen}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent onOpenAutoFocus={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>Upload Files</DialogTitle>
          <DialogDescription className="lg:hidden">Any file except html.</DialogDescription>
          <DialogDescription className="hidden lg:block">Upload any file except html, up to 2 GB each.</DialogDescription>
        </DialogHeader>
        <FileDropzone
          isDragActive={isDragActive}
          getRootProps={getRootProps}
          getInputProps={getInputProps}
          className={cn(loading && 'pointer-events-none opacity-50')}
        />
        {items.length !== 0 && (
          <div className="flex max-h-66 min-w-0 flex-col gap-2 overflow-y-auto p-px">
            {items.map((item) => (
              <RenderUpload
                key={item.url}
                item={item}
                disabled={loading}
                onToggle={items.length > 1 ? () => updateItem(item.url, { isPublic: !item.isPublic }) : undefined}
                onRemove={() => setItems((prev) => prev.filter(({ url }) => url !== item.url))}
              />
            ))}
          </div>
        )}
        {items.length !== 0 && (
          <Field
            orientation="horizontal"
            data-disabled={loading}
          >
            <FieldContent>
              <FieldLabel htmlFor="public">{items.length > 1 ? 'All Public' : 'Public'}</FieldLabel>
              <FieldDescription>{allPublic ? 'Anyone with the link can open without signing in.' : publicItems > 0 ? `${publicItems} of ${items.length} files will be public.` : 'Private, only visible after signing in.'}</FieldDescription>
            </FieldContent>
            <Switch
              id="public"
              disabled={loading}
              checked={allPublic}
              onCheckedChange={handlePublic}
            />
          </Field>
        )}
        {items.length !== 0 && (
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
                  variant="outline"
                  onClick={() => setItems([])}
                  className="flex-1"
                >
                  <TrashIcon />
                  Remove All
                </Button>
                <Button
                  onClick={handleUpload}
                  className="flex-1"
                >
                  <PlusIcon />
                  Upload {items.length} File{items.length > 1 ? 's' : ''}
                </Button>
              </>
            )}
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
