import { CopyIcon, LinkIcon } from 'lucide-react';

import { SwitchField } from '@workspace/ui/components/custom/switch-field';
import { TextField } from '@workspace/ui/components/custom/text-field';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@workspace/ui/components/input-group';
import { Label } from '@workspace/ui/components/label';
import { Separator } from '@workspace/ui/components/separator';
import { copyString } from '@workspace/ui/lib/copy-string';
import { cn } from '@workspace/ui/lib/utils';

export const emptyResource = { name: '', note: '', starred: false, slug: '', thumbnail: '', published: false };

export type ResourceInfo = typeof emptyResource;

interface ResourcesFieldsProps {
  info: ResourceInfo;
  setInfo: (info: ResourceInfo) => void;
  original?: ResourceInfo; // Marks the Changes
}

// Shared by Create and Update
export function ResourcesFields({ info, setInfo, original = info }: ResourcesFieldsProps) {
  return (
    <>
      <TextField
        label="Name"
        placeholder="Untitled Resource"
        value={info.name}
        onValueChange={(name) => setInfo({ ...info, name })}
        isChanged={info.name !== original.name}
      />
      <TextField
        label="Note"
        value={info.note}
        onValueChange={(note) => setInfo({ ...info, note })}
        isChanged={info.note !== original.note}
        isMultiline
        className="hidden xl:flex"
      />
      <SwitchField
        label="Starred"
        checked={info.starred}
        onCheckedChange={(starred) => setInfo({ ...info, starred })}
        isChanged={info.starred !== original.starred}
        className="hidden xl:flex"
      />
      <Separator className="hidden xl:flex" />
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
        <Label htmlFor="thumbnail">Thumbnail</Label>
        <InputGroup className={cn(info.thumbnail !== original.thumbnail && 'border-red-500')}>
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
              <InputGroupButton
                size="icon-sm"
                onClick={() => copyString({ text: info.thumbnail, type: 'link' })}
              >
                <CopyIcon />
              </InputGroupButton>
            </InputGroupAddon>
          )}
        </InputGroup>
      </div>
      <SwitchField
        label="Published"
        checked={info.published}
        onCheckedChange={(published) => setInfo({ ...info, published })}
        isChanged={info.published !== original.published}
      />
    </>
  );
}
