import { useRouter } from 'next/navigation';

import { format } from 'date-fns';
import { UserRoundIcon } from 'lucide-react';

import type { Client } from '@workspace/backend/schema';
import { Avatar, AvatarFallback, AvatarImage } from '@workspace/ui/components/avatar';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@workspace/ui/components/table';

function ClientsRow({ client }: { client: Client }) {
  const router = useRouter();

  return (
    <TableRow
      onClick={() => router.push(`/motakaro/clients/${client._id}`)}
      className="h-12 cursor-pointer"
    >
      <TableCell className="w-12.5">
        <Avatar>
          <AvatarImage
            src={client.avatar}
            alt={client.name}
          />
          <AvatarFallback>
            <UserRoundIcon />
          </AvatarFallback>
        </Avatar>
      </TableCell>
      <TableCell className="font-medium">
        <div className="w-35 max-w-120 truncate md:w-fit">{`${client.name} ${client.surname}`}</div>
      </TableCell>
      <TableCell className="text-muted-foreground">{client.email}</TableCell>
      <TableCell className="hidden text-muted-foreground lg:table-cell">{format(new Date(client._creationTime), 'MMM dd, yyyy')}</TableCell>
      <TableCell className="hidden text-muted-foreground md:table-cell">{format(new Date(client.updated), 'MMM dd, yyyy')}</TableCell>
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
