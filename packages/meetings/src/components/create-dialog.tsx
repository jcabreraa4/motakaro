import { useState } from 'react';

import { CalendarPlusIcon } from 'lucide-react';
import { toast } from 'sonner';

import { type LoadSlots, MeetingsScheduler } from '@workspace/meetings/components/meetings-scheduler';
import { showMeetingError } from '@workspace/meetings/utils/show-meeting-error';
import { Button } from '@workspace/ui/components/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@workspace/ui/components/dialog';
import { Input } from '@workspace/ui/components/input';
import { Label } from '@workspace/ui/components/label';
import { Textarea } from '@workspace/ui/components/textarea';

export interface BookingData {
  start: number;
  timeZone: string;
  guests: string[];
  message: string;
}

interface CreateDialogProps {
  loadSlots: LoadSlots;
  onCreate: (booking: BookingData) => Promise<unknown>;
  disabled?: boolean;
  fields?: React.ReactNode;
  children: React.ReactNode;
}

const emptyInfo = { guests: '', message: '' };

export function CreateDialog({ loadSlots, onCreate, disabled, fields, children }: CreateDialogProps) {
  const [open, setOpen] = useState(false);
  const [info, setInfo] = useState(emptyInfo);
  const [start, setStart] = useState<number>();
  const [attempt, setAttempt] = useState(0); // Loads the Times Again
  const [loading, setLoading] = useState(false);

  function handleOpen(value: boolean) {
    setOpen(value);
    setInfo(emptyInfo);
    setStart(undefined);
  }

  async function handleCreate() {
    if (!start) return;
    setLoading(true);
    await onCreate({
      start,
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      guests: info.guests.split(/[\s,]+/).filter(Boolean),
      message: info.message.trim()
    })
      .then(() => {
        handleOpen(false);
        toast.success('Meeting booked successfully.');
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
          <DialogTitle>Book Meeting</DialogTitle>
          <DialogDescription>Choose a date and time for the call.</DialogDescription>
        </DialogHeader>
        <MeetingsScheduler
          key={attempt}
          loadSlots={loadSlots}
          value={start}
          onValueChange={setStart}
        />
        <div className="grid gap-4 md:grid-cols-2">
          {fields}
          <div className="flex flex-col gap-2 md:col-span-2">
            <Label htmlFor="guests">Guests</Label>
            <Input
              id="guests"
              placeholder="Emails separated by commas"
              value={info.guests}
              onChange={(e) => setInfo({ ...info, guests: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-2 md:col-span-2">
            <Label htmlFor="message">Message</Label>
            <Textarea
              id="message"
              placeholder="What would you like to talk about?"
              value={info.message}
              onChange={(e) => setInfo({ ...info, message: e.target.value })}
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            disabled={!start || disabled || loading}
            onClick={handleCreate}
          >
            <CalendarPlusIcon />
            Book Meeting
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
