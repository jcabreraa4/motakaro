import { type FormEvent, type ReactNode, useState } from 'react';

import { SaveIcon } from 'lucide-react';
import { toast } from 'sonner';

import type { Thread } from '@workspace/agents/components/agents-threads';
import { showError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@workspace/ui/components/dialog';
import { Input } from '@workspace/ui/components/input';
import { Label } from '@workspace/ui/components/label';

interface AgentsRenameProps {
  thread: Thread;
  onRename: (name: string) => Promise<unknown>;
  children: ReactNode;
}

export function AgentsRename({ thread, onRename, children }: AgentsRenameProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(thread.name);

  function handleOpen(value: boolean) {
    setOpen(value);
    setName(thread.name);
  }

  function handleRename(e: FormEvent) {
    e.preventDefault();
    onRename(name)
      .then(() => {
        setOpen(false);
        toast.success('Thread renamed successfully.');
      })
      .catch(showError);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpen}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Rename Thread</DialogTitle>
          <DialogDescription>Choose a name that is easy to find.</DialogDescription>
        </DialogHeader>
        <form
          className="contents"
          onSubmit={handleRename}
        >
          <div className="flex flex-col gap-2">
            <Label htmlFor="thread-name">Name</Label>
            <Input
              id="thread-name"
              maxLength={100}
              placeholder="Untitled Thread"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button
              type="submit"
              className="w-full"
            >
              <SaveIcon />
              Rename Thread
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
