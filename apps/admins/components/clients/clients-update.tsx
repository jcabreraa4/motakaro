import { useAction, useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Client, Membership, Organization } from '@workspace/backend/schema';
import { RecordSheet } from '@workspace/layout/components/record-sheet';
import { SwitchField } from '@workspace/ui/components/custom/switch-field';
import { TextField } from '@workspace/ui/components/custom/text-field';
import { Label } from '@workspace/ui/components/label';
import { Separator } from '@workspace/ui/components/separator';
import { cn } from '@workspace/ui/lib/utils';

import { clientFields } from '@/components/clients/clients-details';
import { MembershipsRole } from '@/components/memberships/memberships-role';

const nameFields = [
  { key: 'name', label: 'Name', placeholder: 'John' },
  { key: 'surname', label: 'Surname', placeholder: 'Doe' }
] as const;

// Only Inside an Organization
type ClientWithRole = Client & Partial<Pick<Membership, 'role'>>;

function getInfo(client: ClientWithRole) {
  return {
    name: client.name,
    surname: client.surname,
    phone: client.phone ?? '',
    twitter: client.twitter ?? '',
    linkedin: client.linkedin ?? '',
    note: client.note ?? '',
    starred: client.starred,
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

  async function handleSave({ name, surname, role, ...info }: typeof original) {
    if (name !== original.name || surname !== original.surname) await renameClient({ clerkId: client.clerkId, name, surname });
    if (organization && role && role !== original.role) await updateMembership({ role, clientClerkId: client.clerkId, organizationClerkId: organization.clerkId });
    await updateClient({ id: client._id, ...info });
  }

  return (
    <RecordSheet
      noun="Client"
      action="update"
      original={original}
      onSave={handleSave}
      trigger={children}
    >
      {(info, setInfo) => (
        <>
          <div className="flex gap-3">
            {nameFields.map(({ key, label, placeholder }) => (
              <TextField
                key={key}
                label={label}
                placeholder={placeholder}
                value={info[key]}
                onValueChange={(value) => setInfo({ ...info, [key]: value })}
                isChanged={info[key] !== original[key]}
                className="flex-1"
              />
            ))}
          </div>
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
          <Separator />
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
          {clientFields.map(({ key, label, placeholder, isMain }) => (
            <TextField
              key={key}
              label={label}
              placeholder={placeholder}
              value={info[key]}
              onValueChange={(value) => setInfo({ ...info, [key]: value })}
              isChanged={info[key] !== original[key]}
              className={cn(!isMain && 'hidden xl:flex')}
            />
          ))}
        </>
      )}
    </RecordSheet>
  );
}
