import { useState } from 'react';

import { useAction, useMutation } from 'convex/react';
import { RotateCcwIcon, SaveIcon } from 'lucide-react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Organization } from '@workspace/backend/schema';
import { showError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';
import { Input } from '@workspace/ui/components/input';
import { Label } from '@workspace/ui/components/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@workspace/ui/components/select';
import { Separator } from '@workspace/ui/components/separator';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from '@workspace/ui/components/sheet';
import { Textarea } from '@workspace/ui/components/textarea';
import { cn } from '@workspace/ui/lib/utils';

import { organizationFields } from '@/components/organizations/organizations-details';

function getInfo(organization: Organization) {
  return {
    name: organization.name,
    note: organization.note ?? '',
    starred: organization.starred.toString(),
    website: organization.website ?? '',
    language: organization.language ?? '',
    phone: organization.phone ?? '',
    twitter: organization.twitter ?? '',
    linkedin: organization.linkedin ?? ''
  };
}

interface OrganizationsUpdateProps {
  organization: Organization;
  children: React.ReactNode;
}

export function OrganizationsUpdate({ organization, children }: OrganizationsUpdateProps) {
  const updateOrganization = useMutation(api.organizations.update);
  const renameOrganization = useAction(api.organizations.rename);

  const original = getInfo(organization);

  const [open, setOpen] = useState(false);
  const [info, setInfo] = useState(original);

  function handleOpen(value: boolean) {
    setOpen(value);
    setInfo(original);
  }

  async function handleUpdate() {
    const { name, starred, ...data } = info;
    try {
      if (name !== original.name) await renameOrganization({ clerkId: organization.clerkId, name });
      await updateOrganization({ id: organization._id, starred: starred === 'true', ...data });
      setOpen(false);
      toast.success('Organization updated successfully.');
    } catch (error) {
      showError(error);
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
          <SheetTitle>Update Organization</SheetTitle>
          <SheetDescription className="md:hidden">Update organization information.</SheetDescription>
          <SheetDescription className="hidden md:block">Update selected organization&apos;s information.</SheetDescription>
        </SheetHeader>
        <div className="grid flex-1 auto-rows-min gap-4 overflow-y-auto px-4 lg:gap-5">
          <div className="flex flex-col gap-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              placeholder="Untitled Organization"
              value={info.name}
              onChange={(e) => setInfo({ ...info, name: e.target.value })}
              className={cn(info.name !== original.name && 'border-red-500')}
            />
          </div>
          <div className="hidden flex-col gap-2 xl:flex">
            <Label htmlFor="note">Note</Label>
            <Textarea
              id="note"
              value={info.note}
              onChange={(e) => setInfo({ ...info, note: e.target.value })}
              className={cn('h-20', info.note !== original.note && 'border-red-500')}
            />
          </div>
          <div className="hidden flex-col gap-2 xl:flex">
            <Label>Starred</Label>
            <Select
              value={info.starred}
              onValueChange={(value) => setInfo({ ...info, starred: value })}
            >
              <SelectTrigger className={cn('w-full', info.starred !== original.starred && 'border-red-500')}>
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
          <Separator className="hidden xl:flex" />
          {organizationFields.map(({ key, label, placeholder }) => (
            <div
              key={key}
              className="flex flex-col gap-2"
            >
              <Label htmlFor={key}>{label}</Label>
              <Input
                id={key}
                placeholder={placeholder}
                value={info[key]}
                onChange={(e) => setInfo({ ...info, [key]: e.target.value })}
                className={cn(info[key] !== original[key] && 'border-red-500')}
              />
            </div>
          ))}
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
            disabled={!info.name.trim()}
            onClick={handleUpdate}
          >
            <SaveIcon />
            Update Organization
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
