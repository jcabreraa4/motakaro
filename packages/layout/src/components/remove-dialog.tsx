import { useState } from 'react';

import { TrashIcon } from 'lucide-react';
import { toast } from 'sonner';

import { showError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@workspace/ui/components/dialog';
import { Spinner } from '@workspace/ui/components/spinner';

interface RemoveDialogProps {
  noun: string;
  action?: 'Delete' | 'Remove'; // Removed Records Still Exist Somewhere Else
  description?: string;
  onRemove: () => Promise<unknown>;
  onSuccess?: () => void;
  children: React.ReactNode;
}

export function RemoveDialog({ noun, action = 'Delete', description = 'This action cannot be undone.', onRemove, onSuccess, children }: RemoveDialogProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleRemove() {
    setLoading(true);
    await onRemove()
      .then(() => {
        setOpen(false);
        toast.success(`${noun} ${action.toLowerCase()}d successfully.`);
        onSuccess?.();
      })
      .catch(showError);
    setLoading(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {action} {noun}
          </DialogTitle>
          <DialogDescription className="md:hidden">{description}</DialogDescription>
          <DialogDescription className="hidden md:block">Are you sure? {description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            variant="destructive"
            disabled={loading}
            className="w-full"
            onClick={handleRemove}
          >
            {loading ? <Spinner /> : <TrashIcon />}
            {action} {noun}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
