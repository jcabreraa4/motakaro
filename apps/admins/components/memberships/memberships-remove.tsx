import { useState } from 'react';

import { useAction } from 'convex/react';
import { TrashIcon } from 'lucide-react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Client, Organization } from '@workspace/backend/schema';
import { showError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@workspace/ui/components/dialog';

interface MembershipsRemoveProps {
  client: Client;
  organization: Organization;
  children: React.ReactNode;
}

export function MembershipsRemove({ client, organization, children }: MembershipsRemoveProps) {
  const removeMembership = useAction(api.memberships.remove);

  const [open, setOpen] = useState(false);

  function handleRemove() {
    removeMembership({ clientClerkId: client.clerkId, organizationClerkId: organization.clerkId })
      .then(() => toast.success('Client removed successfully.'))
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
          <DialogTitle>Remove Client</DialogTitle>
          <DialogDescription>
            {client.email} will lose access to {organization.name}. Their account will not be deleted.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button
              variant="destructive"
              className="w-full"
              onClick={handleRemove}
            >
              <TrashIcon />
              Remove Client
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
