import { useEffect, useState } from 'react';

import { format } from 'date-fns';
import { toast } from 'sonner';

import type { Invoice, Organization } from '@workspace/backend/schema';

import { formatCurrency } from '@/utils/format-currency';

// Generates the PDF in the Browser
export function useInvoice(invoice: Invoice | null, organization?: Organization) {
  const [url, setUrl] = useState<string | null>(null);

  const id = invoice?._id;
  const date = invoice && format(new Date(invoice._creationTime), 'MMMM d, yyyy');
  const name = invoice?.name;
  const amount = invoice && formatCurrency(invoice.amount);

  useEffect(() => {
    if (!id || !date || !name || !amount || !organization) return;

    let active = true;
    let current: string | null = null;

    import('@workspace/pdf/render-invoice')
      .then(({ renderInvoice }) => renderInvoice({ id, date, name, amount, organization: organization.name, website: organization.website }))
      .then((pdf) => {
        if (!active) return;
        current = URL.createObjectURL(pdf);
        setUrl(current);
      })
      .catch(() => active && toast.error('The invoice could not be generated.'));

    return () => {
      active = false;
      if (current) URL.revokeObjectURL(current);
    };
  }, [id, date, name, amount, organization]);

  return url;
}
