import { useState } from 'react';

import { format } from 'date-fns';
import { CalendarClockIcon } from 'lucide-react';
import { toast } from 'sonner';

import { type LoadSlots, MeetingsScheduler } from '@workspace/meetings/components/meetings-scheduler';
import type { MeetingData } from '@workspace/meetings/utils/meeting-data';
import { showMeetingError } from '@workspace/meetings/utils/show-meeting-error';
import { Button } from '@workspace/ui/components/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@workspace/ui/components/dialog';
import { Input } from '@workspace/ui/components/input';
import { Label } from '@workspace/ui/components/label';

interface RescheduleDialogProps {
  meeting: MeetingData;
  loadSlots: LoadSlots;
  onReschedule: (start: number, reason: string) => Promise<unknown>;
  children: React.ReactNode;
}

export function RescheduleDialog({ meeting, loadSlots, onReschedule, children }: RescheduleDialogProps) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [start, setStart] = useState<number>();
  const [attempt, setAttempt] = useState(0); // Loads the Times Again
  const [loading, setLoading] = useState(false);

  function handleOpen(value: boolean) {
    setOpen(value);
    setReason('');
    setStart(undefined);
  }

  async function handleReschedule() {
    if (!start) return;
    setLoading(true);
    await onReschedule(start, reason.trim())
      .then(() => {
        handleOpen(false);
        toast.success('Meeting rescheduled successfully.');
      })
      .catch((error) => {
        showMeetingError(error);
        setStart(undefined);
        setAttempt((attempt) => attempt + 1);
      });
    setLoading(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpen}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent
        onOpenAutoFocus={(e) => e.preventDefault()}
        className="max-h-[90svh] overflow-y-auto sm:max-w-3xl"
      >
        <DialogHeader>
          <DialogTitle>Reschedule Meeting</DialogTitle>
          <DialogDescription>Currently on {format(new Date(meeting.start), "EEEE, MMMM d 'at' HH:mm")}.</DialogDescription>
        </DialogHeader>
        <MeetingsScheduler
          key={attempt}
          loadSlots={loadSlots}
          value={start}
          onValueChange={setStart}
        />
        <div className="flex flex-col gap-2">
          <Label htmlFor="reason">Reason</Label>
          <Input
            id="reason"
            placeholder="Optional"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        </div>
        <DialogFooter>
          <Button
            disabled={!start || loading}
            onClick={handleReschedule}
          >
            <CalendarClockIcon />
            Reschedule Meeting
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
