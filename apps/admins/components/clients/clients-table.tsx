import { useRouter } from 'next/navigation';

import { useMutation } from 'convex/react';
import { format } from 'date-fns';
import { ExternalLinkIcon, MoreHorizontalIcon, PenIcon, StarIcon, StarOffIcon, UserRoundIcon } from 'lucide-react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Client } from '@workspace/backend/schema';
import { showError } from '@workspace/sentry/utils/show-error';
import { Avatar, AvatarFallback, AvatarImage } from '@workspace/ui/components/avatar';
import { Button } from '@workspace/ui/components/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@workspace/ui/components/dropdown-menu';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@workspace/ui/components/table';

import { ClientsUpdate } from '@/components/clients/clients-update';

function ClientsRow({ client }: { client: Client }) {
  const router = useRouter();
  const updateClient = useMutation(api.clients.update);

  function openInternally() {
    router.push(`/motakaro/clients/${client._id}`);
  }

  function openExternally() {
    window.open(`/motakaro/clients/${client._id}`, '_blank');
  }

  function handleUpdate() {
    updateClient({ id: client._id, starred: !client.starred })
      .then(() => toast.success(client.starred ? 'Client unstarred successfully.' : 'Client starred successfully.'))
      .catch(showError);
  }

  return (
    <TableRow className="h-14 cursor-pointer">
      <TableCell
        onClick={openInternally}
        className="w-12.5"
      >
        <Avatar>
          <AvatarImage
            src={client.avatar}
            alt={client.name}
          />
          <AvatarFallback>
            <UserRoundIcon />
          </AvatarFallback>
          {client.starred && <StarIcon className="absolute -right-1.5 -bottom-1.5 z-10 size-4.5 fill-yellow-500 text-background" />}
        </Avatar>
      </TableCell>
      <TableCell
        onClick={openInternally}
        className="font-medium"
      >
        <div className="w-35 max-w-120 truncate md:w-fit">{`${client.name} ${client.surname}`}</div>
      </TableCell>
      <TableCell
        onClick={openInternally}
        className="text-muted-foreground"
      >
        {client.email}
      </TableCell>
      <TableCell
        onClick={openInternally}
        className="hidden text-muted-foreground lg:table-cell"
      >
        {format(new Date(client._creationTime), 'MMM dd, yyyy')}
      </TableCell>
      <TableCell
        onClick={openInternally}
        className="hidden text-muted-foreground md:table-cell"
      >
        {format(new Date(client.updated), 'MMM dd, yyyy')}
      </TableCell>
      <TableCell className="text-right">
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
            <ClientsUpdate client={client}>
              <DropdownMenuItem
                className="cursor-pointer"
                onSelect={(e) => e.preventDefault()}
              >
                <PenIcon />
                Update Client
              </DropdownMenuItem>
            </ClientsUpdate>
            <DropdownMenuItem
              className="cursor-pointer"
              onSelect={(e) => {
                e.preventDefault();
                handleUpdate();
              }}
            >
              {client.starred ? <StarOffIcon /> : <StarIcon />}
              {client.starred ? 'Unmark as Favorite' : 'Mark as Favorite'}
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={openExternally}
              className="cursor-pointer"
            >
              <ExternalLinkIcon />
              Open in a new Tab
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  );
}

export function ClientsTable({ clients }: { clients: Client[] }) {
  const starredClients = clients.filter((client) => client.starred);
  const nonStarredClients = clients.filter((client) => !client.starred);

  return (
    <section className="h-0 flex-1 overflow-y-auto">
      <Table>
        <TableHeader>
          <TableRow className="border-none hover:bg-transparent">
            <TableHead>Name</TableHead>
            <TableHead>&nbsp;</TableHead>
            <TableHead>Email</TableHead>
            <TableHead className="hidden lg:table-cell">Created</TableHead>
            <TableHead className="hidden md:table-cell">Updated</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {[...starredClients, ...nonStarredClients].map((client) => (
            <ClientsRow
              key={client._id}
              client={client}
            />
          ))}
        </TableBody>
      </Table>
    </section>
  );
}
