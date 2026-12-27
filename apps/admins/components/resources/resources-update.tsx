import { useState } from 'react';

import { useMutation } from 'convex/react';
import { CopyIcon, LinkIcon, RotateCcwIcon, SaveIcon } from 'lucide-react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Resource } from '@workspace/backend/schema';
import { showError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';
import { SwitchField } from '@workspace/ui/components/custom/switch-field';
import { Input } from '@workspace/ui/components/input';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@workspace/ui/components/input-group';
import { Label } from '@workspace/ui/components/label';
import { Separator } from '@workspace/ui/components/separator';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from '@workspace/ui/components/sheet';
import { Textarea } from '@workspace/ui/components/textarea';
import { cn } from '@workspace/ui/lib/utils';

import { copyString } from '@/utils/copy-string';

function CopyLinkButton({ link }: { link: string }) {
  return (
    <InputGroupButton
      size="icon-sm"
      onClick={() => copyString({ text: link, type: 'link' })}
    >
      <CopyIcon />
    </InputGroupButton>
  );
}

interface ResourcesUpdateProps {
  resource: Resource;
  onSuccess?: () => void;
  children: React.ReactNode;
}

export function ResourcesUpdate({ resource, onSuccess, children }: ResourcesUpdateProps) {
  const updateResource = useMutation(api.resources.update);

  const original = { name: resource.name, note: resource.note, starred: resource.starred, slug: resource.slug ?? '', description: resource.description ?? '', link: resource.link, embed: resource.embed, thumbnail: resource.thumbnail, published: resource.published };

  const [open, setOpen] = useState(false);
  const [info, setInfo] = useState(original);

  function handleOpen(value: boolean) {
    setOpen(value);
    setInfo(original);
  }

  function handleUpdate() {
    updateResource({ id: resource._id, name: info.name, note: info.note, starred: info.starred, slug: info.slug, description: info.description, link: info.link, embed: info.embed, thumbnail: info.thumbnail, published: info.published })
      .then(() => {
        setOpen(false);
        toast.success('Resource updated successfully.');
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
          <SheetTitle>Update Resource</SheetTitle>
          <SheetDescription className="md:hidden">Update resource information.</SheetDescription>
          <SheetDescription className="hidden md:block">Update selected resource&apos;s information.</SheetDescription>
        </SheetHeader>
        <div className="grid flex-1 auto-rows-min gap-4 overflow-y-auto px-4 lg:gap-5">
          <div className="flex flex-col gap-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              placeholder="Untitled Resource"
              value={info.name}
              onChange={(e) => setInfo({ ...info, name: e.target.value })}
              className={cn(info.name !== resource.name && 'border-red-500')}
            />
          </div>
          <div className="hidden flex-col gap-2 xl:flex">
            <Label htmlFor="note">Note</Label>
            <Textarea
              id="note"
              value={info.note}
              onChange={(e) => setInfo({ ...info, note: e.target.value })}
              className={cn('h-20', info.note !== resource.note && 'border-red-500')}
            />
          </div>
          <SwitchField
            label="Starred"
            checked={info.starred}
            onCheckedChange={(starred) => setInfo({ ...info, starred })}
            isChanged={info.starred !== resource.starred}
            className="hidden xl:flex"
          />
          <Separator className="hidden xl:flex" />
          <div className="flex flex-col gap-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              className={cn('h-20', info.description !== original.description && 'border-red-500')}
              value={info.description}
              onChange={(e) => setInfo({ ...info, description: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="slug">Slug</Label>
            <InputGroup className={cn(info.slug !== original.slug && 'border-red-500')}>
              <InputGroupInput
                id="slug"
                placeholder="From the Name"
                value={info.slug}
                onChange={(e) => setInfo({ ...info, slug: e.target.value })}
              />
              <InputGroupAddon>/resources/</InputGroupAddon>
            </InputGroup>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="link">Video</Label>
            <InputGroup className={cn(info.link !== resource.link && 'border-red-500')}>
              <InputGroupInput
                id="link"
                placeholder="https://www.video.com"
                value={info.link}
                onChange={(e) => setInfo({ ...info, link: e.target.value })}
              />
              <InputGroupAddon>
                <LinkIcon />
              </InputGroupAddon>
              {info.link && (
                <InputGroupAddon align="inline-end">
                  <CopyLinkButton link={info.link} />
                </InputGroupAddon>
              )}
            </InputGroup>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="embed">Embed</Label>
            <InputGroup className={cn(info.embed !== resource.embed && 'border-red-500')}>
              <InputGroupInput
                id="embed"
                placeholder="https://www.embed.com"
                value={info.embed}
                onChange={(e) => setInfo({ ...info, embed: e.target.value })}
              />
              <InputGroupAddon>
                <LinkIcon />
              </InputGroupAddon>
              {info.embed && (
                <InputGroupAddon align="inline-end">
                  <CopyLinkButton link={info.embed} />
                </InputGroupAddon>
              )}
            </InputGroup>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="thumbnail">Thumbnail</Label>
            <InputGroup className={cn(info.thumbnail !== resource.thumbnail && 'border-red-500')}>
              <InputGroupInput
                id="thumbnail"
                placeholder="https://www.thumbnail.com"
                value={info.thumbnail}
                onChange={(e) => setInfo({ ...info, thumbnail: e.target.value })}
              />
              <InputGroupAddon>
                <LinkIcon />
              </InputGroupAddon>
              {info.thumbnail && (
                <InputGroupAddon align="inline-end">
                  <CopyLinkButton link={info.thumbnail} />
                </InputGroupAddon>
              )}
            </InputGroup>
          </div>
          <SwitchField
            label="Published"
            checked={info.published}
            onCheckedChange={(published) => setInfo({ ...info, published })}
            isChanged={info.published !== resource.published}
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
            Update Resource
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
