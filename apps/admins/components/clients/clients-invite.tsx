import { useState } from 'react';

import { useAction } from 'convex/react';
import { SendIcon } from 'lucide-react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Membership } from '@workspace/backend/schema';
import { showError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';
import { Input } from '@workspace/ui/components/input';
import { Label } from '@workspace/ui/components/label';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from '@workspace/ui/components/sheet';

import { MembershipsRole } from '@/components/memberships/memberships-role';
import { OrganizationsSelect } from '@/components/organizations/organizations-select';

const emptyInfo = { organizationClerkId: '', email: '', role: 'org:member' as Membership['role'] };

export function ClientsInvite({ children }: { children: React.ReactNode }) {
  const createInvitation = useAction(api.invitations.create);

  const [open, setOpen] = useState(false);
  const [info, setInfo] = useState(emptyInfo);
  const [loading, setLoading] = useState(false);

  async function handleInvite() {
    setLoading(true);
    await createInvitation(info)
      .then(() => {
        setOpen(false);
        toast.success('Invitation sent successfully.');
        setInfo(emptyInfo);
      })
      .catch(showError);
    setLoading(false);
  }

  return (
    <Sheet
      open={open}
      onOpenChange={setOpen}
    >
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent
        className="data-[side=right]:w-full"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <SheetHeader>
          <SheetTitle>Invite Client</SheetTitle>
          <SheetDescription className="md:hidden">Specify client information.</SheetDescription>
          <SheetDescription className="hidden md:block">Specify new client&apos;s information.</SheetDescription>
        </SheetHeader>
        <div className="grid flex-1 auto-rows-min grid-cols-1 gap-4 overflow-y-auto px-4 lg:gap-5">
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
          <div className="flex flex-col gap-2">
            <Label>Role</Label>
            <MembershipsRole
              value={info.role}
              onValueChange={(value) => setInfo({ ...info, role: value })}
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
