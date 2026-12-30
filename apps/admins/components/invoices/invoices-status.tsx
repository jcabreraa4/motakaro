import type { Invoice } from '@workspace/backend/schema';
import { StatusBadge } from '@workspace/ui/components/custom/status-badge';

const variants = {
  pending: 'outline',
  paid: 'default'
} as const;

export function InvoicesStatus({ status }: { status: Invoice['status'] }) {
  return (
    <StatusBadge
      status={status}
      variant={variants[status]}
    />
  );
}
