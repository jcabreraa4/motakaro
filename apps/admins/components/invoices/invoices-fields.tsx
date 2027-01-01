import type { Invoice } from '@workspace/backend/schema';
import { MainFields } from '@workspace/layout/components/main-fields';
import { DateSelect } from '@workspace/ui/components/custom/date-select';
import { SelectField } from '@workspace/ui/components/custom/select-field';
import { TextField } from '@workspace/ui/components/custom/text-field';
import { Label } from '@workspace/ui/components/label';
import { Separator } from '@workspace/ui/components/separator';
import { cn } from '@workspace/ui/lib/utils';

import { OrganizationsSelect } from '@/components/organizations/organizations-select';
import { invoicesCurrencies, invoicesStatuses, parseAmount } from '@/utils/invoices-data';

export const emptyInvoice = { name: '', note: '', starred: false, organizationClerkId: '', amount: '', currency: 'usd' as Invoice['currency'], status: 'pending' as Invoice['status'], date: '' };

export type InvoiceInfo = typeof emptyInvoice;

export function isValidInvoice(info: InvoiceInfo) {
  return !!info.organizationClerkId && !!info.date && parseAmount(info.amount) > 0;
}

interface InvoicesFieldsProps {
  info: InvoiceInfo;
  setInfo: (info: InvoiceInfo) => void;
  original?: InvoiceInfo; // Marks the Changes
  isPayment?: boolean; // Fixed by Clerk
}

// Shared by Create and Update
export function InvoicesFields({ info, setInfo, original = info, isPayment }: InvoicesFieldsProps) {
  return (
    <>
      <MainFields
        noun="Invoice"
        info={info}
        setInfo={setInfo}
        original={original}
      />
      {!isPayment && (
        <>
          <Separator />
          <div className="flex flex-col gap-2">
            <Label htmlFor="organization">Organization</Label>
            <OrganizationsSelect
              id="organization"
              value={info.organizationClerkId}
              onValueChange={(organizationClerkId) => setInfo({ ...info, organizationClerkId })}
              className={cn(info.organizationClerkId !== original.organizationClerkId && 'border-red-500')}
            />
          </div>
          <TextField
            label="Amount"
            placeholder="950.00"
            value={info.amount}
            onValueChange={(amount) => setInfo({ ...info, amount })}
            isChanged={info.amount !== original.amount}
          />
          <SelectField
            label="Currency"
            options={invoicesCurrencies}
            value={info.currency}
            onValueChange={(currency) => setInfo({ ...info, currency })}
            isChanged={info.currency !== original.currency}
          />
          <SelectField
            label="Status"
            options={invoicesStatuses}
            value={info.status}
            onValueChange={(status) => setInfo({ ...info, status })}
            isChanged={info.status !== original.status}
          />
          <div className="flex flex-col gap-2">
            <Label htmlFor="date">Date</Label>
            <DateSelect
              id="date"
              value={info.date}
              onValueChange={(date) => setInfo({ ...info, date })}
              className={cn(info.date !== original.date && 'border-red-500')}
            />
          </div>
        </>
      )}
    </>
  );
}
