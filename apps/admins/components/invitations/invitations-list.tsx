import { useQuery } from 'convex/react';
import { format } from 'date-fns';
import { CrownIcon, MailIcon, MoreHorizontalIcon, TrashIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Organization } from '@workspace/backend/schema';
import { Avatar, AvatarFallback } from '@workspace/ui/components/avatar';
import { Button } from '@workspace/ui/components/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@workspace/ui/components/dropdown-menu';
import { Separator } from '@workspace/ui/components/separator';

import { InvitationsRemove } from '@/components/invitations/invitations-remove';

export function InvitationsList({ organization }: { organization: Organization }) {
  const invitations = useQuery(api.invitations.list, { organizationId: organization._id });

  if (!invitations?.length) return null;

  return (
    <>
      <Separator />
      <section className="flex flex-col gap-2">
        <h2 className="pl-2 font-medium select-none">Invitations</h2>
        {invitations.map((invitation) => (
          <div
            key={invitation._id}
            className="flex items-center gap-2 rounded-md pr-1 hover:bg-muted"
          >
            <div className="flex min-w-0 flex-1 items-center gap-3 p-2">
              <Avatar>
                <AvatarFallback>
                  <MailIcon className="size-4" />
                </AvatarFallback>
                {invitation.role === 'org:admin' && (
                  <CrownIcon
                    aria-label="Admin"
                    className="absolute -right-1.5 -bottom-1.5 z-10 size-4.5 fill-yellow-500 text-background"
                  />
                )}
              </Avatar>
              <div className="grid min-w-0 text-sm">
                <span className="truncate font-medium">{invitation.email}</span>
                <span className="truncate text-muted-foreground">Expires {format(new Date(invitation.expires), 'MMM dd, yyyy')}</span>
              </div>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8 cursor-pointer"
                >
                  <MoreHorizontalIcon />
                  <span className="sr-only">Open menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-fit"
              >
                <InvitationsRemove
                  invitation={invitation}
                  organization={organization}
                >
                  <DropdownMenuItem
                    className="cursor-pointer"
                    onSelect={(e) => e.preventDefault()}
                  >
                    <TrashIcon />
                    Remove Invitation
                  </DropdownMenuItem>
                </InvitationsRemove>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ))}
      </section>
    </>
  );
}
