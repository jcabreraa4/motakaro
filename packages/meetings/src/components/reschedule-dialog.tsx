import { useState } from 'react';

import { format } from 'date-fns';
import { CalendarClockIcon } from 'lucide-react';

import { ActionDialog } from '@workspace/layout/components/action-dialog';
import { type LoadSlots, MeetingsScheduler } from '@workspace/meetings/components/meetings-scheduler';
import type { MeetingData } from '@workspace/meetings/utils/meetings-data';
import { TextField } from '@workspace/ui/components/custom/text-field';

interface RescheduleDialogProps {
  meeting: MeetingData;
  loadSlots: LoadSlots;
  onReschedule: (start: number, reason: string) => Promise<unknown>;
  children: React.ReactNode;
}

export function RescheduleDialog({ meeting, loadSlots, onReschedule, children }: RescheduleDialogProps) {
  const [reason, setReason] = useState('');
  const [start, setStart] = useState<number>();
  const [attempt, setAttempt] = useState(0); // Loads the Times Again

  function handleOpen() {
    setReason('');
    setStart(undefined);
  }

  function handleError() {
    setStart(undefined);
    setAttempt((attempt) => attempt + 1);
  }

  return (
    <ActionDialog
      isMedium
      title="Reschedule Meeting"
      description={`Currently on ${format(new Date(meeting.start), "EEEE, MMMM d 'at' HH:mm")}.`}
      icon={CalendarClockIcon}
      disabled={!start}
      success="Meeting rescheduled successfully."
      onOpen={handleOpen}
      onAction={() => onReschedule(start!, reason.trim())}
      onError={handleError}
      trigger={children}
    >
      <MeetingsScheduler
        key={attempt}
        loadSlots={loadSlots}
        value={start}
        onValueChange={setStart}
      />
      <TextField
        label="Reason"
        placeholder="Write a reason..."
        value={reason}
        onValueChange={setReason}
      />
    </ActionDialog>
  );
}
