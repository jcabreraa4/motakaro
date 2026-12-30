import { useEffect, useState } from 'react';

import { format } from 'date-fns';

import type { Invoice, Organization } from '@workspace/backend/schema';
import { showError } from '@workspace/sentry/utils/show-error';

import { formatCurrency } from '@/utils/format-currency';

// Generated in the Browser
export function useInvoice(invoice: Invoice | null, organization?: Organization) {
  const [url, setUrl] = useState<string | null>(null);

  const id = invoice?._id;
  const date = invoice && format(new Date(invoice._creationTime), 'MMMM d, yyyy');
  const name = invoice && (invoice.name || 'Untitled Invoice');
  const amount = invoice && formatCurrency(invoice.amount);

  useEffect(() => {
    if (!id || !date || !name || !amount || !organization) return;

    let isActive = true;
    let current: string | null = null;

    import('@workspace/pdf/render-invoice')
      .then(({ renderInvoice }) => renderInvoice({ id, date, name, amount, organization: organization.name, website: organization.website }))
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
  }, [id, date, name, amount, organization]);

  return url;
}
