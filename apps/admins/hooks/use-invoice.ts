import { useEffect, useState } from 'react';

import { format, parseISO } from 'date-fns';

import type { Invoice, Organization } from '@workspace/backend/schema';
import { showError } from '@workspace/sentry/utils/show-error';

import { formatCurrency } from '@/utils/format-currency';
import { invoicesStatuses } from '@/utils/invoices-data';

// Generated in the Browser
export function useInvoice(invoice: Invoice | null, organization?: Organization) {
  const [url, setUrl] = useState<string | null>(null);

  const id = invoice?._id;
  const date = invoice && format(parseISO(invoice.date), 'MMMM d, yyyy');
  const name = invoice && (invoice.name || 'Untitled Invoice');
  const amount = invoice && formatCurrency(invoice.amount, invoice.currency);
  const status = invoicesStatuses.find(({ value }) => value === invoice?.status)?.label;

  useEffect(() => {
    if (!id || !date || !name || !amount || !status || !organization) return;

    let isActive = true;
    let current: string | null = null;

    import('@workspace/pdf/render-invoice')
      .then(({ renderInvoice }) => renderInvoice({ id, date, name, amount, status, organization: organization.name, website: organization.website }))
      .then((pdf) => {
        if (!isActive) return;
        current = URL.createObjectURL(pdf);
        setUrl(current);
      })
      .catch((error) => isActive && showError(error));

    return () => {
      isActive = false;
      if (current) URL.revokeObjectURL(current);
    };
  }, [id, date, name, amount, status, organization]);

  return url;
}
