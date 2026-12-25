import { useState } from 'react';

import { useAction } from 'convex/react';
import { TrashIcon } from 'lucide-react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Invitation, Organization } from '@workspace/backend/schema';
import { showError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@workspace/ui/components/dialog';

interface InvitationsRemoveProps {
  invitation: Invitation;
  organization: Organization;
  children: React.ReactNode;
}

export function InvitationsRemove({ invitation, organization, children }: InvitationsRemoveProps) {
  const removeInvitation = useAction(api.invitations.remove);

  const [open, setOpen] = useState(false);

  function handleRemove() {
    removeInvitation({ clerkId: invitation.clerkId, organizationClerkId: organization.clerkId })
      .then(() => toast.success('Invitation removed successfully.'))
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
          <DialogTitle>Remove Invitation</DialogTitle>
          <DialogDescription>
            {invitation.email} will no longer be able to join {organization.name}.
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
              Remove Invitation
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
