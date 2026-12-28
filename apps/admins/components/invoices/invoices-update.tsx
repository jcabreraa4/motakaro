import { useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Invoice } from '@workspace/backend/schema';
import { RecordSheet } from '@workspace/layout/components/record-sheet';
import { SwitchField } from '@workspace/ui/components/custom/switch-field';
import { TextField } from '@workspace/ui/components/custom/text-field';

interface InvoicesUpdateProps {
  invoice: Invoice;
  children: React.ReactNode;
}

// Name and Amount Come From the Payment, so They Can Not Be Changed
export function InvoicesUpdate({ invoice, children }: InvoicesUpdateProps) {
  const updateInvoice = useMutation(api.invoices.update);

  const original = { note: invoice.note, starred: invoice.starred };

  return (
    <RecordSheet
      noun="Invoice"
      action="update"
      original={original}
      onSave={(info) => updateInvoice({ id: invoice._id, ...info })}
      trigger={children}
    >
      {(info, setInfo) => (
        <>
          <TextField
            label="Note"
            value={info.note}
            onValueChange={(note) => setInfo({ ...info, note })}
            isChanged={info.note !== original.note}
            multiline
          />
          <SwitchField
            label="Starred"
            checked={info.starred}
            onCheckedChange={(starred) => setInfo({ ...info, starred })}
            isChanged={info.starred !== original.starred}
            className="hidden xl:flex"
          />
        </>
      )}
    </RecordSheet>
  );
}
