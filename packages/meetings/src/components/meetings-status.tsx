import type { MeetingData } from '@workspace/meetings/utils/meeting-data';
import { StatusBadge } from '@workspace/ui/components/custom/status-badge';

const variants = {
  scheduled: 'outline',
  ongoing: 'motakaro',
  finished: 'default',
  cancelled: 'destructive',
  rejected: 'destructive'
} as const;

export function MeetingsStatus({ status }: { status: MeetingData['status'] }) {
  return (
    <StatusBadge
      status={status}
      variant={variants[status]}
    />
  );
}
