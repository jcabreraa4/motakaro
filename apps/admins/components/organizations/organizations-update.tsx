import { useAction, useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Organization } from '@workspace/backend/schema';
import { SummaryField } from '@workspace/crm/components/summary-field';
import { RecordSheet } from '@workspace/layout/components/record-sheet';
import { SwitchField } from '@workspace/ui/components/custom/switch-field';
import { TextField } from '@workspace/ui/components/custom/text-field';
import { Separator } from '@workspace/ui/components/separator';
import { cn } from '@workspace/ui/lib/utils';

import { organizationFields } from '@/components/organizations/organizations-details';

function getInfo(organization: Organization) {
  return {
    name: organization.name,
    note: organization.note ?? '',
    starred: organization.starred,
    website: organization.website ?? '',
    industry: organization.industry ?? '',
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

  async function handleSave({ name, ...info }: typeof original) {
    if (name !== original.name) await renameOrganization({ clerkId: organization.clerkId, name });
    await updateOrganization({ id: organization._id, ...info });
  }

  return (
    <RecordSheet
      noun="Organization"
      action="update"
      original={original}
      isValid={(info) => !!info.name.trim()}
      onSave={handleSave}
      trigger={children}
    >
      {(info, setInfo) => (
        <>
          <TextField
            label="Name"
            placeholder="Untitled Organization"
            value={info.name}
            onValueChange={(name) => setInfo({ ...info, name })}
            isChanged={info.name !== original.name}
          />
          <SummaryField
            value={info.note}
            onValueChange={(note) => setInfo((info) => ({ ...info, note }))} // The Summary Arrives Later
            isChanged={info.note !== original.note}
            website={info.website}
          />
          <SwitchField
            label="Starred"
            checked={info.starred}
            onCheckedChange={(starred) => setInfo({ ...info, starred })}
            isChanged={info.starred !== original.starred}
            className="hidden xl:flex"
          />
          <Separator />
          {organizationFields.map(({ key, label, placeholder, isMain }) => (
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
