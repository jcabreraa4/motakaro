import type { Route } from 'next';

import { FastLink } from '@fast-link/next';
import { useMutation, useQuery } from 'convex/react';
import { format } from 'date-fns';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Organization } from '@workspace/backend/schema';

import { OrganizationsField } from '@/components/organizations/organizations-field';
import { formatCurrency } from '@/utils/format-currency';

export const organizationFields = [
  { key: 'website', label: 'Website', placeholder: 'https://www.website.com' },
  { key: 'language', label: 'Language', placeholder: 'English' },
  { key: 'phone', label: 'Phone', placeholder: '+1 (555) 123-4567' },
  { key: 'twitter', label: 'Twitter', placeholder: 'https://twitter.com/username' },
  { key: 'linkedin', label: 'LinkedIn', placeholder: 'https://linkedin.com/in/username' }
] as const;

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-9 items-center text-sm">
      <span className="w-28 shrink-0 text-muted-foreground select-none">{label}</span>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

export function OrganizationsDetails({ organization }: { organization: Organization }) {
  const updateOrganization = useMutation(api.organizations.update);

  const invoices = useQuery(api.invoices.list, {});
  const paid = invoices?.filter((invoice) => invoice.organizationId === organization._id).reduce((total, invoice) => total + invoice.amount, 0);

  function handleUpdate(data: Partial<Pick<Organization, (typeof organizationFields)[number]['key']>>) {
    updateOrganization({ id: organization._id, ...data }).catch(() => toast.error('An internal error has occurred.'));
  }

  return (
    <section className="flex flex-col gap-0.5">
      <DetailRow label="Plan">
        <span className="px-2 capitalize">{organization.plan}</span>
      </DetailRow>
      <DetailRow label="Total paid">
        <FastLink
          href={`/${organization.slug}/invoices` as Route}
          className="px-2 underline-offset-4 hover:underline"
        >
          {paid !== undefined && formatCurrency(paid)}
        </FastLink>
      </DetailRow>
      <DetailRow label="Client since">
        <span className="px-2">{format(new Date(organization._creationTime), 'MMM dd, yyyy')}</span>
      </DetailRow>
      {organizationFields.map(({ key, label }) => (
        <DetailRow
          key={key}
          label={label}
        >
          <OrganizationsField
            label={label}
            value={organization[key]}
            placeholder={`Add ${label}`}
            onSave={(value) => handleUpdate({ [key]: value })}
          />
        </DetailRow>
      ))}
    </section>
  );
}
