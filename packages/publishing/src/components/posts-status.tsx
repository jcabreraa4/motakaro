import type { Post } from '@workspace/backend/schema';
import { Badge } from '@workspace/ui/components/badge';

const variants = {
  draft: 'outline',
  scheduled: 'secondary',
  publishing: 'secondary',
  published: 'default',
  failed: 'destructive'
} as const;

export function PostsStatus({ status }: { status: Post['status'] }) {
  return (
    <Badge
      variant={variants[status]}
      className="capitalize"
    >
      {status}
    </Badge>
  );
}
