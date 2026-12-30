import { useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Meeting } from '@workspace/backend/schema';
import { RecordSheet } from '@workspace/layout/components/record-sheet';
import { SwitchField } from '@workspace/ui/components/custom/switch-field';
import { TextField } from '@workspace/ui/components/custom/text-field';
import { Label } from '@workspace/ui/components/label';
import { Separator } from '@workspace/ui/components/separator';
import { cn } from '@workspace/ui/lib/utils';

import { OrganizationsSelect } from '@/components/organizations/organizations-select';
import { useOrganizations } from '@/hooks/use-organizations';

interface MeetingsUpdateProps {
  meeting: Meeting;
  children: React.ReactNode;
}

// Date Stays Fixed
export function MeetingsUpdate({ meeting, children }: MeetingsUpdateProps) {
  const updateMeeting = useMutation(api.meetings.update);

  const { organizations, getId } = useOrganizations();

  const organization = organizations?.find((organization) => organization._id === meeting.organizationId);
  const original = { name: meeting.name, note: meeting.note, starred: meeting.starred, organizationClerkId: organization?.clerkId ?? '' };

  async function handleSave({ organizationClerkId, ...info }: typeof original) {
    await updateMeeting({ id: meeting._id, ...info, ...(organizationClerkId !== original.organizationClerkId ? { organizationId: getId(organizationClerkId) ?? null } : {}) });
  }

  return (
    <RecordSheet
      noun="Meeting"
      action="update"
      original={original}
      onSave={handleSave}
      trigger={children}
    >
      {(info, setInfo) => (
        <>
          <TextField
            label="Name"
            placeholder="Untitled Meeting"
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
            <Label htmlFor="organization">Organization</Label>
            <OrganizationsSelect
              id="organization"
              value={info.organizationClerkId}
              onValueChange={(organizationClerkId) => setInfo({ ...info, organizationClerkId })}
              className={cn(info.organizationClerkId !== original.organizationClerkId && 'border-red-500')}
            />
          </div>
        </>
      )}
    </RecordSheet>
  );
}
