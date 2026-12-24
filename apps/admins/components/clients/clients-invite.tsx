import { useState } from 'react';

import { useAction } from 'convex/react';
import { SendIcon } from 'lucide-react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import { Button } from '@workspace/ui/components/button';
import { Input } from '@workspace/ui/components/input';
import { Label } from '@workspace/ui/components/label';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from '@workspace/ui/components/sheet';

import { OrganizationsSelect } from '@/components/organizations/organizations-select';

export function ClientsInvite({ children }: { children: React.ReactNode }) {
  const createMembership = useAction(api.memberships.create);

  const [open, setOpen] = useState(false);
  const [info, setInfo] = useState({ organizationClerkId: '', email: '' });
  const [loading, setLoading] = useState(false);

  async function handleInvite() {
    setLoading(true);
    await createMembership(info)
      .then(() => {
        setOpen(false);
        toast.success('Invitation sent successfully.');
        setInfo({ organizationClerkId: '', email: '' });
      })
      .catch(() => toast.error('The invitation could not be sent.'));
    setLoading(false);
  }

  return (
    <Sheet
      open={open}
      onOpenChange={setOpen}
    >
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent onOpenAutoFocus={(e) => e.preventDefault()}>
        <SheetHeader>
          <SheetTitle>Invite Client</SheetTitle>
          <SheetDescription className="md:hidden">Specify client information.</SheetDescription>
          <SheetDescription className="hidden md:block">Specify new client&apos;s information.</SheetDescription>
        </SheetHeader>
        <div className="grid flex-1 auto-rows-min gap-4 px-4 lg:gap-5">
          <div className="flex flex-col gap-2">
            <Label htmlFor="organization">Organization</Label>
            <OrganizationsSelect
              id="organization"
              value={info.organizationClerkId}
              onValueChange={(value) => setInfo({ ...info, organizationClerkId: value })}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="m@example.com"
              value={info.email}
              onChange={(e) => setInfo({ ...info, email: e.target.value })}
            />
          </div>
        </div>
        <SheetFooter>
          <Button
            disabled={!info.organizationClerkId || !info.email || loading}
            onClick={handleInvite}
          >
            <SendIcon />
            Send Invitation
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
