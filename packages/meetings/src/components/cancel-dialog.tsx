import { useState } from 'react';

import { CalendarXIcon } from 'lucide-react';

import { ActionDialog } from '@workspace/layout/components/action-dialog';
import { TextField } from '@workspace/ui/components/custom/text-field';

interface CancelDialogProps {
  onCancel: (reason: string) => Promise<unknown>;
  children: React.ReactNode;
}

export function CancelDialog({ onCancel, children }: CancelDialogProps) {
  const [reason, setReason] = useState('');

  return (
    <ActionDialog
      isDestructive
      title="Cancel Meeting"
      description="All attendees will be notified by email."
      icon={CalendarXIcon}
      success="Meeting cancelled successfully."
      onOpen={() => setReason('')}
      onAction={() => onCancel(reason.trim())}
      trigger={children}
    >
      <TextField
        label="Reason"
        placeholder="Write a reason..."
        value={reason}
        onValueChange={setReason}
      />
    </ActionDialog>
  );
}
