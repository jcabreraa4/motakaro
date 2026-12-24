import { useState } from 'react';

import { useAction } from 'convex/react';
import { SendIcon } from 'lucide-react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Organization } from '@workspace/backend/schema';
import { Button } from '@workspace/ui/components/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@workspace/ui/components/dialog';
import { Input } from '@workspace/ui/components/input';

interface MembershipsInviteProps {
  organization: Organization;
  children: React.ReactNode;
}

export function MembershipsInvite({ organization, children }: MembershipsInviteProps) {
  const createMembership = useAction(api.memberships.create);

  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await createMembership({ organizationClerkId: organization.clerkId, email })
      .then(() => {
        setOpen(false);
        setEmail('');
        toast.success('Invitation sent successfully.');
      })
      .catch(() => toast.error('The invitation could not be sent.'));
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
          className="flex flex-col gap-6"
        >
          <Input
            required
            type="email"
            aria-label="Email"
            placeholder="m@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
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
