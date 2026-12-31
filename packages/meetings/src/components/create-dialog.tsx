import { useState } from 'react';

import { CalendarPlusIcon } from 'lucide-react';

import { ActionDialog } from '@workspace/layout/components/action-dialog';
import { type LoadSlots, MeetingsScheduler } from '@workspace/meetings/components/meetings-scheduler';
import { TextField } from '@workspace/ui/components/custom/text-field';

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
  const [info, setInfo] = useState(emptyInfo);
  const [start, setStart] = useState<number>();
  const [attempt, setAttempt] = useState(0); // Loads the Times Again

  function handleOpen() {
    setInfo(emptyInfo);
    setStart(undefined);
  }

  function handleCreate() {
    return onCreate({
      start: start!,
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      guests: info.guests.split(/[\s,]+/).filter(Boolean),
      message: info.message.trim()
    });
  }

  function handleError() {
    setStart(undefined);
    setAttempt((attempt) => attempt + 1);
  }

  return (
    <ActionDialog
      isLarge
      title="Book Meeting"
      description="Choose a date and time for the call."
      icon={CalendarPlusIcon}
      disabled={!start || disabled}
      success="Meeting booked successfully."
      onOpen={handleOpen}
      onAction={handleCreate}
      onError={handleError}
      trigger={children}
    >
      <MeetingsScheduler
        key={attempt}
        loadSlots={loadSlots}
        value={start}
        onValueChange={setStart}
      />
      <div className="grid gap-4 md:grid-cols-2">
        {fields}
        <TextField
          label="Guests"
          placeholder="Emails separated by commas"
          value={info.guests}
          onValueChange={(guests) => setInfo({ ...info, guests })}
          className="md:col-span-2"
        />
        <TextField
          isMultiline
          label="Message"
          placeholder="What would you like to talk about?"
          value={info.message}
          onValueChange={(message) => setInfo({ ...info, message })}
          className="md:col-span-2"
        />
      </div>
    </ActionDialog>
  );
}
