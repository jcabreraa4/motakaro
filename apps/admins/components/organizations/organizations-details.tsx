import { useMutation, useQuery } from 'convex/react';
import { format } from 'date-fns';

import { api } from '@workspace/backend/_generated/api';
import type { Invoice, Organization } from '@workspace/backend/schema';
import { showError } from '@workspace/sentry/utils/show-error';
import { DetailRow } from '@workspace/ui/components/custom/detail-row';
import { InlineField } from '@workspace/ui/components/custom/inline-field';

import { formatCurrency } from '@/utils/format-currency';
import { invoicesCurrencies } from '@/utils/invoices-data';

// Main Ones on Mobile
export const organizationFields = [
  { key: 'website', label: 'Website', placeholder: 'https://www.website.com', isMain: true },
  { key: 'industry', label: 'Industry', placeholder: 'Software', isMain: false },
  { key: 'language', label: 'Language', placeholder: 'English', isMain: false },
  { key: 'phone', label: 'Phone', placeholder: '+1 (555) 123-4567', isMain: true },
  { key: 'twitter', label: 'Twitter', placeholder: 'https://twitter.com/username', isMain: false },
  { key: 'linkedin', label: 'LinkedIn', placeholder: 'https://linkedin.com/in/username', isMain: false }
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

  const invoices = useQuery(api.invoices.list, { organizationId: organization._id });
  const paid = invoices?.filter(({ status }) => status === 'paid');
  const totals = paid && sumInvoices(paid);

  function handleUpdate(data: Partial<Pick<Organization, (typeof organizationFields)[number]['key']>>) {
    updateOrganization({ id: organization._id, ...data }).catch(showError);
  }

  return (
    <section className="flex flex-col gap-0.5">
      <DetailRow label="Plan">
        <span className="px-2 capitalize">{organization.plan}</span>
      </DetailRow>
      <DetailRow label="Paid">
        <span className="px-2">{totals}</span>
      </DetailRow>
      <DetailRow label="Created">
        <span className="px-2">{format(new Date(organization._creationTime), 'MMM dd, yyyy')}</span>
      </DetailRow>
      {organizationFields.map(({ key, label }) => (
        <DetailRow
          key={key}
          label={label}
        >
          <InlineField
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
