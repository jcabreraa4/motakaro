import { useState } from 'react';

import { useMutation } from 'convex/react';
import { RotateCcwIcon, SaveIcon } from 'lucide-react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { DocumentMetadata } from '@workspace/backend/schema';
import { showError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';
import { SwitchField } from '@workspace/ui/components/custom/switch-field';
import { Input } from '@workspace/ui/components/input';
import { Label } from '@workspace/ui/components/label';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from '@workspace/ui/components/sheet';
import { Textarea } from '@workspace/ui/components/textarea';
import { cn } from '@workspace/ui/lib/utils';

interface DocumentsUpdateProps {
  document: DocumentMetadata;
  onSuccess?: () => void;
  children: React.ReactNode;
}

export function DocumentsUpdate({ document, onSuccess, children }: DocumentsUpdateProps) {
  const updateDocument = useMutation(api.documents.clientUpdate);

  const original = { name: document.name, note: document.note, clientStarred: document.clientStarred };

  const [open, setOpen] = useState(false);
  const [info, setInfo] = useState(original);

  function handleOpen(value: boolean) {
    setOpen(value);
    setInfo(original);
  }

  function handleUpdate() {
    updateDocument({ id: document._id, name: info.name, note: info.note, clientStarred: info.clientStarred })
      .then(() => {
        setOpen(false);
        toast.success('Document updated successfully.');
        onSuccess?.();
      })
      .catch(showError);
  }

  return (
    <Sheet
      open={open}
      onOpenChange={handleOpen}
    >
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent onOpenAutoFocus={(e) => e.preventDefault()}>
        <SheetHeader>
          <SheetTitle>Update Document</SheetTitle>
          <SheetDescription className="md:hidden">Update document information.</SheetDescription>
          <SheetDescription className="hidden md:block">Update selected document&apos;s information.</SheetDescription>
        </SheetHeader>
        <div className="grid flex-1 auto-rows-min gap-4 overflow-y-auto px-4 lg:gap-5">
          <div className="flex flex-col gap-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              placeholder="Untitled Document"
              value={info.name}
              onChange={(e) => setInfo({ ...info, name: e.target.value })}
              className={cn(info.name !== document.name && 'border-red-500')}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="note">Note</Label>
            <Textarea
              id="note"
              value={info.note}
              onChange={(e) => setInfo({ ...info, note: e.target.value })}
              className={cn('h-20', info.note !== document.note && 'border-red-500')}
            />
          </div>
          <SwitchField
            label="Starred"
            checked={info.clientStarred}
            onCheckedChange={(clientStarred) => setInfo({ ...info, clientStarred })}
            isChanged={info.clientStarred !== document.clientStarred}
            className="hidden xl:flex"
          />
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
          <Button onClick={handleUpdate}>
            <SaveIcon />
            Update Document
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
