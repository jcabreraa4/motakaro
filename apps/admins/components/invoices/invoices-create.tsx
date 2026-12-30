import { useMutation } from 'convex/react';
import { format } from 'date-fns';

import { api } from '@workspace/backend/_generated/api';
import type { Organization } from '@workspace/backend/schema';
import { RecordSheet } from '@workspace/layout/components/record-sheet';

import { InvoicesFields, emptyInvoice, isValidInvoice } from '@/components/invoices/invoices-fields';
import { InvoicesScan } from '@/components/invoices/invoices-scan';
import { useOrganizations } from '@/hooks/use-organizations';
import { parseAmount } from '@/utils/invoices-data';

interface InvoicesCreateProps {
  organization?: Organization; // Selected from the Start
  children: React.ReactNode;
}

export function InvoicesCreate({ organization, children }: InvoicesCreateProps) {
  const createInvoice = useMutation(api.invoices.create);

  const { getId } = useOrganizations();

  return (
    <RecordSheet
      noun="Invoice"
      action="create"
      original={{ ...emptyInvoice, organizationClerkId: organization?.clerkId ?? '', date: format(new Date(), 'yyyy-MM-dd') }}
      isValid={isValidInvoice}
      onSave={({ organizationClerkId, amount, ...info }) => createInvoice({ ...info, amount: parseAmount(amount), organizationId: getId(organizationClerkId)! })}
      trigger={children}
      secondary={(setInfo) => <InvoicesScan onScan={(fields) => setInfo((info) => ({ ...info, ...fields, ...(organization ? { organizationClerkId: info.organizationClerkId } : {}) }))} />}
    >
      {(info, setInfo) => (
        <InvoicesFields
          info={info}
          setInfo={setInfo}
        />
      )}
    </RecordSheet>
  );
}
