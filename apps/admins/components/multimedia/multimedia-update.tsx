import { useState } from 'react';

import { useAction, useMutation } from 'convex/react';
import { InfoIcon, LinkIcon, RotateCcwIcon, SaveIcon } from 'lucide-react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { MediaFile } from '@workspace/backend/schema';
import { Button } from '@workspace/ui/components/button';
import { Input } from '@workspace/ui/components/input';
import { Label } from '@workspace/ui/components/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@workspace/ui/components/select';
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

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [info, setInfo] = useState({ name: file.name, note: file.note, starred: file.starred.toString(), isPublic: (file.bucket === 'public').toString(), clientVisible: file.clientVisible.toString(), clientStarred: file.clientStarred.toString() });

  const bucket = info.isPublic === 'true' ? 'public' : 'private';

  async function handleUpdate() {
    setLoading(true);
    try {
      await updateFile({ id: file._id, name: info.name, note: info.note, starred: info.starred === 'true', clientVisible: info.clientVisible === 'true', clientStarred: info.clientStarred === 'true' });
      if (bucket !== file.bucket) await moveFile({ id: file._id, bucket });
      setOpen(false);
      toast.success('File updated successfully.');
      onSuccess?.();
    } catch {
      toast.error('An internal error has ocurred.');
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setInfo({ name: file.name, note: file.note, starred: file.starred.toString(), isPublic: (file.bucket === 'public').toString(), clientVisible: file.clientVisible.toString(), clientStarred: file.clientStarred.toString() });
  }

  function disableReset() {
    return (
      JSON.stringify(info) ===
      JSON.stringify({
        name: file.name,
        note: file.note,
        starred: file.starred.toString(),
        isPublic: (file.bucket === 'public').toString(),
        clientVisible: file.clientVisible.toString(),
        clientStarred: file.clientStarred.toString()
      })
    );
  }

  return (
    <Sheet
      open={open}
      onOpenChange={setOpen}
    >
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent onOpenAutoFocus={(e) => e.preventDefault()}>
        <SheetHeader>
          <SheetTitle>Update File</SheetTitle>
          <SheetDescription className="md:hidden">Update file information.</SheetDescription>
          <SheetDescription className="hidden md:block">Update selected file&apos;s information.</SheetDescription>
        </SheetHeader>
        <div className="grid flex-1 auto-rows-min gap-4 px-4 lg:gap-5">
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
          <div className="hidden flex-col gap-2 xl:flex">
            <Label>Starred</Label>
            <Select
              value={info.starred}
              onValueChange={(value) => setInfo({ ...info, starred: value })}
            >
              <SelectTrigger className={cn('w-full', info.starred !== file.starred.toString() && 'border-red-500')}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="true">True</SelectItem>
                  <SelectItem value="false">False</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-2">
            <Label>Public</Label>
            <Select
              value={info.isPublic}
              onValueChange={(value) => setInfo({ ...info, isPublic: value })}
            >
              <SelectTrigger className={cn('w-full', bucket !== file.bucket && 'border-red-500')}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="true">True</SelectItem>
                  <SelectItem value="false">False</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
            {bucket !== file.bucket && <p className="text-sm text-muted-foreground">{bucket === 'public' ? 'Anyone with the link will be able to open it without signing in.' : 'The current public link will stop working.'}</p>}
          </div>
          {file.organizationId && (
            <>
              <Separator />
              <div className="flex flex-col gap-2">
                <Label>Clients Visible</Label>
                <Select
                  value={info.clientVisible}
                  onValueChange={(value) => setInfo({ ...info, clientVisible: value })}
                >
                  <SelectTrigger className={cn('w-full', info.clientVisible !== file.clientVisible.toString() && 'border-red-500')}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="true">True</SelectItem>
                      <SelectItem value="false">False</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-2">
                <Label>Clients Starred</Label>
                <Select
                  value={info.clientStarred}
                  onValueChange={(value) => setInfo({ ...info, clientStarred: value })}
                >
                  <SelectTrigger className={cn('w-full', info.clientStarred !== file.clientStarred.toString() && 'border-red-500')}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="true">True</SelectItem>
                      <SelectItem value="false">False</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            </>
          )}
        </div>
        <SheetFooter>
          <Button
            disabled={disableReset()}
            variant="outline"
            className="hidden xl:flex"
            onClick={handleReset}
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
