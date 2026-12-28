import type { Person } from '@workspace/backend/schema';
import { StatusBadge } from '@workspace/ui/components/custom/status-badge';

const variants = {
  new: 'outline',
  contacted: 'secondary',
  interested: 'motakaro',
  meeting: 'green',
  won: 'default',
  lost: 'destructive'
} as const;

export function PeopleStatus({ status }: { status: Person['status'] }) {
  return (
    <StatusBadge
      status={status}
      variant={variants[status]}
    />
  );
}
