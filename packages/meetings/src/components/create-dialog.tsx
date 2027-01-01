import { useState } from 'react';

import { CalendarPlusIcon } from 'lucide-react';

import { ActionDialog } from '@workspace/layout/components/action-dialog';
import { type LoadSlots, MeetingsScheduler } from '@workspace/meetings/components/meetings-scheduler';
import { TextField } from '@workspace/ui/components/custom/text-field';

export interface BookingData {
  start: number;
  timeZone: string;
  message: string;
}

interface CreateDialogProps {
  loadSlots: LoadSlots;
  onOpen: () => void; // Resets the Fields
  onCreate: (booking: BookingData) => Promise<unknown>;
  disabled?: boolean;
  fields: React.ReactNode; // Who Comes
  children: React.ReactNode;
}

export function CreateDialog({ loadSlots, onOpen, onCreate, disabled, fields, children }: CreateDialogProps) {
  const [message, setMessage] = useState('');
  const [start, setStart] = useState<number>();
  const [attempt, setAttempt] = useState(0); // Loads the Times Again

  function handleOpen() {
    onOpen();
    setMessage('');
    setStart(undefined);
  }

  function handleCreate() {
    return onCreate({
      start: start!,
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      message: message.trim()
    });
  }

  function handleError() {
    setStart(undefined);
    setAttempt((attempt) => attempt + 1);
  }

  return (
    <ActionDialog
      isMedium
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
      <div className="flex flex-wrap gap-4 md:gap-x-5">
        {fields}
        <TextField
          isMultiline
          label="Message"
          placeholder="What would you like to talk about?"
          value={message}
          onValueChange={setMessage}
          className="w-full"
        />
      </div>
    </ActionDialog>
  );
}
