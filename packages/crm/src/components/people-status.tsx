import type { Person } from '@workspace/backend/schema';
import { Badge } from '@workspace/ui/components/badge';

const variants = {
  new: 'secondary',
  contacted: 'secondary',
  interested: 'default',
  meeting: 'default',
  won: 'default',
  lost: 'outline'
} as const;

export function PeopleStatus({ status }: { status: Person['status'] }) {
  return (
    <Badge
      variant={variants[status]}
      className="capitalize"
    >
      {status}
    </Badge>
  );
}
