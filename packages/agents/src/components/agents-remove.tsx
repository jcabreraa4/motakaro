import { type ReactNode, useState } from 'react';

import { TrashIcon } from 'lucide-react';
import { toast } from 'sonner';

import { showError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@workspace/ui/components/dialog';

interface AgentsRemoveProps {
  onRemove: () => Promise<unknown>;
  children: ReactNode;
}

export function AgentsRemove({ onRemove, children }: AgentsRemoveProps) {
  const [open, setOpen] = useState(false);

  function handleRemove() {
    onRemove()
      .then(() => {
        setOpen(false);
        toast.success('Thread deleted successfully.');
      })
      .catch(showError);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete Thread</DialogTitle>
          <DialogDescription className="md:hidden">This action cannot be undone.</DialogDescription>
          <DialogDescription className="hidden md:block">Are you sure? This action cannot be undone.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            variant="destructive"
            className="w-full"
            onClick={handleRemove}
          >
            <TrashIcon />
            Delete Thread
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
