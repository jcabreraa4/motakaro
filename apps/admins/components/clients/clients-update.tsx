import { useState } from 'react';

import { useAction, useMutation } from 'convex/react';
import { RotateCcwIcon, SaveIcon } from 'lucide-react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Client, Membership, Organization } from '@workspace/backend/schema';
import { showError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';
import { Input } from '@workspace/ui/components/input';
import { Label } from '@workspace/ui/components/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@workspace/ui/components/select';
import { Separator } from '@workspace/ui/components/separator';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from '@workspace/ui/components/sheet';
import { Textarea } from '@workspace/ui/components/textarea';
import { cn } from '@workspace/ui/lib/utils';

import { MembershipsRole } from '@/components/memberships/memberships-role';

const nameFields = [
  { key: 'name', label: 'Name', placeholder: 'John' },
  { key: 'surname', label: 'Surname', placeholder: 'Doe' }
] as const;

const fields = [
  { key: 'phone', label: 'Phone', placeholder: '+1 (555) 123-4567' },
  { key: 'twitter', label: 'Twitter', placeholder: 'https://twitter.com/username' },
  { key: 'linkedin', label: 'LinkedIn', placeholder: 'https://linkedin.com/in/username' }
] as const;

// The Role Only Exists Inside an Organization
type ClientWithRole = Client & Partial<Pick<Membership, 'role'>>;

function getInfo(client: ClientWithRole) {
  return {
    name: client.name,
    surname: client.surname,
    phone: client.phone ?? '',
    twitter: client.twitter ?? '',
    linkedin: client.linkedin ?? '',
    note: client.note ?? '',
    starred: client.starred.toString(),
    role: client.role
  };
}

interface ClientsUpdateProps {
  client: ClientWithRole;
  organization?: Organization;
  children: React.ReactNode;
}

export function ClientsUpdate({ client, organization, children }: ClientsUpdateProps) {
  const updateClient = useMutation(api.clients.update);
  const renameClient = useAction(api.clients.rename);
  const updateMembership = useAction(api.memberships.update);

  const original = getInfo(client);

  const [open, setOpen] = useState(false);
  const [info, setInfo] = useState(original);

  function handleOpen(value: boolean) {
    setOpen(value);
    setInfo(original);
  }

  async function handleUpdate() {
    const { name, surname, starred, role, ...data } = info;
    try {
      if (name !== original.name || surname !== original.surname) await renameClient({ clerkId: client.clerkId, name, surname });
      if (organization && role && role !== original.role) await updateMembership({ role, clientClerkId: client.clerkId, organizationClerkId: organization.clerkId });
      await updateClient({ id: client._id, starred: starred === 'true', ...data });
      setOpen(false);
      toast.success('Client updated successfully.');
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
          <SheetTitle>Update Client</SheetTitle>
          <SheetDescription className="md:hidden">Update client information.</SheetDescription>
          <SheetDescription className="hidden md:block">Update selected client&apos;s information.</SheetDescription>
        </SheetHeader>
        <div className="grid flex-1 auto-rows-min gap-4 overflow-y-auto px-4 lg:gap-5">
          {nameFields.map(({ key, label, placeholder }) => (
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
          {organization && info.role && (
            <div className="flex flex-col gap-2">
              <Label>Role</Label>
              <MembershipsRole
                value={info.role}
                onValueChange={(role) => setInfo({ ...info, role })}
                className={cn(info.role !== original.role && 'border-red-500')}
              />
            </div>
          )}
          {fields.map(({ key, label, placeholder }) => (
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
          <Button onClick={handleUpdate}>
            <SaveIcon />
            Update Client
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
