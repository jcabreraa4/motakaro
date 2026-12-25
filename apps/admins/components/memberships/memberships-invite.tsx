import { useState } from 'react';

import { useAction } from 'convex/react';
import { SendIcon } from 'lucide-react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Membership, Organization } from '@workspace/backend/schema';
import { showError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@workspace/ui/components/dialog';
import { Input } from '@workspace/ui/components/input';

import { MembershipsRole } from '@/components/memberships/memberships-role';

interface MembershipsInviteProps {
  organization: Organization;
  children: React.ReactNode;
}

export function MembershipsInvite({ organization, children }: MembershipsInviteProps) {
  const createInvitation = useAction(api.invitations.create);

  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<Membership['role']>('org:member');
  const [loading, setLoading] = useState(false);

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await createInvitation({ organizationClerkId: organization.clerkId, email, role })
      .then(() => {
        setOpen(false);
        setEmail('');
        setRole('org:member');
        toast.success('Invitation sent successfully.');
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
          <DialogTitle>Invite Client</DialogTitle>
          <DialogDescription>They will receive an email to join {organization.name}.</DialogDescription>
        </DialogHeader>
        <form
          onSubmit={handleInvite}
          className="flex flex-col gap-4"
        >
          <Input
            required
            type="email"
            aria-label="Email"
            placeholder="m@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <MembershipsRole
            value={role}
            onValueChange={setRole}
          />
          <DialogFooter>
            <Button
              type="submit"
              disabled={loading}
              className="w-full"
            >
              <SendIcon />
              Send Invitation
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
