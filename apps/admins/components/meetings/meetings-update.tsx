import { useState } from 'react';

import { useMutation } from 'convex/react';
import { RotateCcwIcon, SaveIcon } from 'lucide-react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Meeting } from '@workspace/backend/schema';
import { showError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';
import { Label } from '@workspace/ui/components/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@workspace/ui/components/select';
import { Separator } from '@workspace/ui/components/separator';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from '@workspace/ui/components/sheet';
import { Textarea } from '@workspace/ui/components/textarea';
import { cn } from '@workspace/ui/lib/utils';

import { OrganizationsSelect } from '@/components/organizations/organizations-select';
import { useOrganizations } from '@/hooks/use-organizations';

interface MeetingsUpdateProps {
  meeting: Meeting;
  children: React.ReactNode;
}

// Name and Date Come From Cal.com, so They Can Not Be Changed Here
export function MeetingsUpdate({ meeting, children }: MeetingsUpdateProps) {
  const updateMeeting = useMutation(api.meetings.update);

  const { organizations } = useOrganizations();

  const organization = organizations?.find((organization) => organization._id === meeting.organizationId);
  const original = { note: meeting.note, starred: meeting.starred.toString(), organizationClerkId: organization?.clerkId ?? '' };

  const [open, setOpen] = useState(false);
  const [info, setInfo] = useState(original);

  function handleOpen(value: boolean) {
    setOpen(value);
    setInfo(original);
  }

  function handleUpdate() {
    const selected = organizations?.find((organization) => organization.clerkId === info.organizationClerkId);
    updateMeeting({ id: meeting._id, note: info.note, starred: info.starred === 'true', ...(info.organizationClerkId !== original.organizationClerkId ? { organizationId: selected?._id ?? null } : {}) })
      .then(() => {
        setOpen(false);
        toast.success('Meeting updated successfully.');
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
          <SheetTitle>Update Meeting</SheetTitle>
          <SheetDescription className="md:hidden">Update meeting information.</SheetDescription>
          <SheetDescription className="hidden md:block">Update selected meeting&apos;s information.</SheetDescription>
        </SheetHeader>
        <div className="grid flex-1 auto-rows-min gap-4 overflow-y-auto px-4 lg:gap-5">
          <div className="flex flex-col gap-2">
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
          <Separator />
          <div className="flex flex-col gap-2">
            <Label htmlFor="organization">Organization</Label>
            <OrganizationsSelect
              id="organization"
              value={info.organizationClerkId}
              onValueChange={(value) => setInfo({ ...info, organizationClerkId: value })}
            />
          </div>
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
            Update Meeting
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
