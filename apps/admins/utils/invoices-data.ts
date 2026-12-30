import type { Invoice } from '@workspace/backend/schema';
import type { Option } from '@workspace/ui/lib/find-option';

export const invoicesStatuses: Option<Invoice['status']>[] = [
  { value: 'pending', label: 'Pending' },
  { value: 'paid', label: 'Paid' }
];

export const invoicesCurrencies: Option<Invoice['currency']>[] = [
  { value: 'usd', label: 'Dollars' },
  { value: 'eur', label: 'Euros' }
];

// Accepts Decimal Commas
export function parseAmount(amount: string) {
  return /^\d+([.,]\d{1,2})?$/.test(amount.trim()) ? Number(amount.trim().replace(',', '.')) : 0;
}
