import { useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Invoice } from '@workspace/backend/schema';
import { RecordSheet } from '@workspace/layout/components/record-sheet';

import { type InvoiceInfo, InvoicesFields, isValidInvoice } from '@/components/invoices/invoices-fields';
import { useOrganizations } from '@/hooks/use-organizations';
import { parseAmount } from '@/utils/invoices-data';

interface InvoicesUpdateProps {
  invoice: Invoice;
  children: React.ReactNode;
}

export function InvoicesUpdate({ invoice, children }: InvoicesUpdateProps) {
  const updateInvoice = useMutation(api.invoices.update);

  const { organizations, getId } = useOrganizations();

  const isPayment = !!invoice.clerkId;
  const organization = organizations?.find((organization) => organization._id === invoice.organizationId);
  const original = { name: invoice.name, note: invoice.note, starred: invoice.starred, organizationClerkId: organization?.clerkId ?? '', amount: invoice.amount.toFixed(2), currency: invoice.currency, status: invoice.status, date: invoice.date };

  async function handleSave({ name, note, starred, organizationClerkId, amount, ...payment }: InvoiceInfo) {
    await updateInvoice({ id: invoice._id, name, note, starred, ...(isPayment ? {} : { ...payment, amount: parseAmount(amount), organizationId: getId(organizationClerkId) }) });
  }

  return (
    <RecordSheet
      noun="Invoice"
      action="update"
      original={original}
      isValid={(info) => isPayment || isValidInvoice(info)}
      onSave={handleSave}
      trigger={children}
    >
      {(info, setInfo) => (
        <InvoicesFields
          info={info}
          setInfo={setInfo}
          original={original}
          isPayment={isPayment}
        />
      )}
    </RecordSheet>
  );
}
