import { useRouter } from 'next/navigation';

import { format } from 'date-fns';
import { StarIcon, UserRoundIcon } from 'lucide-react';

import type { Client } from '@workspace/backend/schema';
import { Avatar, AvatarFallback, AvatarImage } from '@workspace/ui/components/avatar';
import { CornerIcon } from '@workspace/ui/components/custom/corner-icon';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@workspace/ui/components/table';

import { ClientsMenu } from '@/components/clients/clients-menu';

function ClientsRow({ client }: { client: Client }) {
  const router = useRouter();

  function openInternally() {
    router.push(`/motakaro/clients/${client._id}`);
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
          {client.starred && (
            <CornerIcon
              icon={StarIcon}
              label="Starred"
            />
          )}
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
        <ClientsMenu client={client} />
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
