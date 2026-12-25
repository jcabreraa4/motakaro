import type { MeetingData } from '@workspace/meetings/utils/meeting-data';
import { Badge } from '@workspace/ui/components/badge';

const variants = {
  scheduled: 'secondary',
  ongoing: 'default',
  finished: 'outline',
  cancelled: 'destructive',
  rejected: 'destructive'
} as const;

export function MeetingsStatus({ status }: { status: MeetingData['status'] }) {
  return (
    <Badge
      variant={variants[status]}
      className="capitalize"
    >
      {status}
    </Badge>
  );
}
