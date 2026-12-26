import { useState } from 'react';

import { useAction, useMutation } from 'convex/react';
import { InfoIcon, LinkIcon, RotateCcwIcon, SaveIcon } from 'lucide-react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { MediaFile } from '@workspace/backend/schema';
import { showError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';
import { SwitchField } from '@workspace/ui/components/custom/switch-field';
import { Input } from '@workspace/ui/components/input';
import { Label } from '@workspace/ui/components/label';
import { Separator } from '@workspace/ui/components/separator';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from '@workspace/ui/components/sheet';
import { Spinner } from '@workspace/ui/components/spinner';
import { Textarea } from '@workspace/ui/components/textarea';
import { cn } from '@workspace/ui/lib/utils';

import { copyString } from '@/utils/copy-string';

interface MultimediaUpdateProps {
  file: MediaFile;
  onSuccess?: () => void;
  children: React.ReactNode;
}

export function MultimediaUpdate({ file, onSuccess, children }: MultimediaUpdateProps) {
  const updateFile = useMutation(api.multimedia.update);
  const moveFile = useAction(api.multimedia.move);

  const original = { name: file.name, note: file.note, starred: file.starred, isPublic: file.bucket === 'public', clientVisible: file.clientVisible, clientStarred: file.clientStarred };

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [info, setInfo] = useState(original);

  function handleOpen(value: boolean) {
    setOpen(value);
    setInfo(original);
  }

  const bucket = info.isPublic ? 'public' : 'private';

  async function handleUpdate() {
    setLoading(true);
    try {
      await updateFile({ id: file._id, name: info.name, note: info.note, starred: info.starred, clientVisible: info.clientVisible, clientStarred: info.clientStarred });
      if (bucket !== file.bucket) await moveFile({ id: file._id, bucket });
      setOpen(false);
      toast.success('File updated successfully.');
      onSuccess?.();
    } catch (error) {
      showError(error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Sheet
      open={open}
      onOpenChange={handleOpen}
    >
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent onOpenAutoFocus={(e) => e.preventDefault()}>
        <SheetHeader>
          <SheetTitle>Update File</SheetTitle>
          <SheetDescription className="md:hidden">Update file information.</SheetDescription>
          <SheetDescription className="hidden md:block">Update selected file&apos;s information.</SheetDescription>
        </SheetHeader>
        <div className="grid flex-1 auto-rows-min gap-4 overflow-y-auto px-4 lg:gap-5">
          {file.bucket === 'public' ? (
            <Button
              variant="outline"
              className="truncate"
              onClick={() => copyString({ text: file.url!, type: 'link' })}
            >
              <LinkIcon />
              <span className="truncate">{file.url!}</span>
            </Button>
          ) : (
            <Button
              variant="outline"
              className="pointer-events-none truncate"
            >
              <InfoIcon />
              <span className="truncate">Private files do not have a persistent link</span>
            </Button>
          )}
          <div className="flex flex-col gap-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              placeholder="Untitled File"
              value={info.name}
              onChange={(e) => setInfo({ ...info, name: e.target.value })}
              className={cn(info.name !== file.name && 'border-red-500')}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="note">Note</Label>
            <Textarea
              id="note"
              value={info.note}
              onChange={(e) => setInfo({ ...info, note: e.target.value })}
              className={cn('h-20', info.note !== file.note && 'border-red-500')}
            />
          </div>
          <SwitchField
            label="Starred"
            checked={info.starred}
            onCheckedChange={(starred) => setInfo({ ...info, starred })}
            isChanged={info.starred !== file.starred}
            className="hidden xl:flex"
          />
          <Separator />
          <SwitchField
            label="Public"
            checked={info.isPublic}
            onCheckedChange={(isPublic) => setInfo({ ...info, isPublic })}
            isChanged={bucket !== file.bucket}
            description={bucket === file.bucket ? undefined : bucket === 'public' ? 'Anyone with the link will be able to open it without signing in.' : 'The current public link will stop working.'}
          />
          {file.organizationId && (
            <>
              <SwitchField
                label="Clients Visible"
                checked={info.clientVisible}
                onCheckedChange={(clientVisible) => setInfo({ ...info, clientVisible })}
                isChanged={info.clientVisible !== file.clientVisible}
              />
              <SwitchField
                label="Clients Starred"
                checked={info.clientStarred}
                onCheckedChange={(clientStarred) => setInfo({ ...info, clientStarred })}
                isChanged={info.clientStarred !== file.clientStarred}
              />
            </>
          )}
        </div>
        <SheetFooter>
          <Button
            disabled={JSON.stringify(info) === JSON.stringify(original)}
            variant="outline"
            className="hidden xl:flex"
            onClick={() => setInfo(original)}
          >
            <RotateCcwIcon />
            Clear Changes
          </Button>
          <Button
            disabled={loading}
            onClick={handleUpdate}
          >
            {loading ? <Spinner /> : <SaveIcon />}
            Update File
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
