import { CopyIcon, LinkIcon } from 'lucide-react';

import { MainFields } from '@workspace/layout/components/main-fields';
import { SwitchField } from '@workspace/ui/components/custom/switch-field';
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
      <MainFields
        noun="Resource"
        info={info}
        setInfo={setInfo}
        original={original}
      />
      <Separator />
      <div className="flex flex-col gap-2">
        <Label htmlFor="slug">Slug</Label>
        <InputGroup className={cn(info.slug !== original.slug && 'border-red-500')}>
          <InputGroupInput
            id="slug"
            placeholder="untitled-resource"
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
            placeholder="https://example.com/image.png"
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
