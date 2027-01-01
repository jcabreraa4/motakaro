import { useAction, useMutation, useQuery } from 'convex/react';
import { format } from 'date-fns';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Invoice, Organization } from '@workspace/backend/schema';
import { showConvexError } from '@workspace/sentry/utils/show-error';
import { DetailField } from '@workspace/ui/components/custom/detail-field';
import { DetailRow } from '@workspace/ui/components/custom/detail-row';
import { getFieldLink } from '@workspace/ui/lib/field-link';

import { OrganizationsStatus } from '@/components/organizations/organizations-status';
import { formatCurrency } from '@/utils/format-currency';
import { invoicesCurrencies } from '@/utils/invoices-data';

// Main Ones on Mobile
export const organizationFields = [
  { key: 'website', label: 'Website', placeholder: 'https://example.com', isMain: true },
  { key: 'industry', label: 'Industry', placeholder: 'Software', isMain: false },
  { key: 'language', label: 'Language', placeholder: 'English', isMain: false },
  { key: 'phone', label: 'Phone', placeholder: '+1 (555) 123-4567', isMain: true },
  { key: 'twitter', label: 'Twitter', placeholder: 'https://twitter.com/username', isMain: false },
  { key: 'linkedin', label: 'LinkedIn', placeholder: 'https://linkedin.com/company/username', isMain: false }
] as const;

// Currencies Never Mix
function sumInvoices(invoices: Invoice[]) {
  const totals = invoicesCurrencies.flatMap(({ value: currency }) => {
    const total = invoices.filter((invoice) => invoice.currency === currency).reduce((total, { amount }) => total + amount, 0);
    return total ? [formatCurrency(total, currency)] : [];
  });
  return totals.join(' + ') || formatCurrency(0, 'usd');
}

export function OrganizationsDetails({ organization }: { organization: Organization }) {
  const updateOrganization = useMutation(api.organizations.update);
  const renameOrganization = useAction(api.organizations.rename);

  const invoices = useQuery(api.invoices.list, { organizationId: organization._id });
  const paid = invoices?.filter(({ status }) => status === 'paid');
  const totals = paid && sumInvoices(paid);

  function handleRename(name: string) {
    renameOrganization({ clerkId: organization.clerkId, name })
      .then(() => toast.success('Organization renamed successfully.'))
      .catch(showConvexError);
  }

  function handleUpdate(data: Partial<Pick<Organization, (typeof organizationFields)[number]['key']>>) {
    updateOrganization({ id: organization._id, ...data }).catch(showConvexError);
  }

  return (
    <>
      <DetailField
        required
        label="Name"
        value={organization.name}
        onSave={handleRename}
      />
      <DetailRow label="Plan">
        <div className="px-2">
          <OrganizationsStatus plan={organization.plan} />
        </div>
      </DetailRow>
      <DetailRow label="Paid">
        <p className="px-2">{totals}</p>
      </DetailRow>
      {organizationFields.map(({ key, label }) => (
        <DetailField
          key={key}
          label={label}
          value={organization[key]}
          link={getFieldLink(key, organization[key])}
          onSave={(value) => handleUpdate({ [key]: value })}
        />
      ))}
      <DetailRow label="Created">
        <p className="px-2">{format(new Date(organization._creationTime), 'MMM dd, yyyy')}</p>
      </DetailRow>
    </>
  );
}
