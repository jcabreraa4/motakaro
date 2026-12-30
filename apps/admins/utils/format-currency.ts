import type { Invoice } from '@workspace/backend/schema';

export function formatCurrency(amount: number, currency: Invoice['currency']) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount);
}
