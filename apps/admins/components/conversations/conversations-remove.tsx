import { useState } from 'react';

import { useMutation } from 'convex/react';
import { TrashIcon } from 'lucide-react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { showError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@workspace/ui/components/dialog';

interface ConversationsRemoveProps {
  id: Id<'conversations'>;
  onSuccess?: () => void;
  children: React.ReactNode;
}

export function ConversationsRemove({ id, onSuccess, children }: ConversationsRemoveProps) {
  const removeConversation = useMutation(api.conversations.remove);

  const [open, setOpen] = useState(false);

  function handleRemove() {
    removeConversation({ id })
      .then(() => {
        setOpen(false);
        toast.success('Conversation deleted successfully.');
        onSuccess?.();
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
          <DialogTitle>Delete Conversation</DialogTitle>
          <DialogDescription className="md:hidden">This action cannot be undone.</DialogDescription>
          <DialogDescription className="hidden md:block">Are you sure? This action cannot be undone.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button
              variant="destructive"
              className="w-full"
              onClick={handleRemove}
            >
              <TrashIcon />
              Delete Conversation
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
