import type { Post } from '@workspace/backend/schema';
import { StatusBadge } from '@workspace/ui/components/custom/status-badge';

const variants = {
  draft: 'outline',
  scheduled: 'secondary',
  publishing: 'motakaro',
  published: 'default',
  failed: 'destructive'
} as const;

export function PostsStatus({ status }: { status: Post['status'] }) {
  return (
    <StatusBadge
      status={status}
      variant={variants[status]}
    />
  );
}
