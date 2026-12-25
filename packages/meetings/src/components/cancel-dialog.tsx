import { useState } from 'react';

import { CalendarXIcon } from 'lucide-react';
import { toast } from 'sonner';

import { showMeetingError } from '@workspace/meetings/utils/show-meeting-error';
import { Button } from '@workspace/ui/components/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@workspace/ui/components/dialog';
import { Input } from '@workspace/ui/components/input';
import { Label } from '@workspace/ui/components/label';

interface CancelDialogProps {
  onCancel: (reason: string) => Promise<unknown>;
  children: React.ReactNode;
}

export function CancelDialog({ onCancel, children }: CancelDialogProps) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);

  function handleOpen(value: boolean) {
    setOpen(value);
    setReason('');
  }

  async function handleCancel() {
    setLoading(true);
    await onCancel(reason.trim())
      .then(() => {
        handleOpen(false);
        toast.success('Meeting cancelled successfully.');
      })
      .catch(showMeetingError);
    setLoading(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpen}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent onOpenAutoFocus={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>Cancel Meeting</DialogTitle>
          <DialogDescription>All attendees will be notified by email.</DialogDescription>
        </DialogHeader>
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
            variant="destructive"
            disabled={loading}
            onClick={handleCancel}
            className="w-full"
          >
            <CalendarXIcon />
            Cancel Meeting
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
