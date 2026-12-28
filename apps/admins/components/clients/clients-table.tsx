import { useRouter } from 'next/navigation';

import { UserRoundIcon } from 'lucide-react';

import type { Client } from '@workspace/backend/schema';
import { Avatar, AvatarFallback, AvatarImage } from '@workspace/ui/components/avatar';
import { DataTable } from '@workspace/ui/components/custom/data-table';
import { starredFirst } from '@workspace/ui/lib/starred-first';
import { createColumns } from '@workspace/ui/lib/table-columns';

import { ClientsMenu } from '@/components/clients/clients-menu';

const isStarred = (client: Client) => client.starred;

const columns = createColumns<Client>(({ accessor, name, created, updated, actions }) => [
  name({
    isStarred,
    getName: (client) => `${client.name} ${client.surname}`,
    renderIcon: (client) => (
      <Avatar>
        <AvatarImage
          src={client.avatar}
          alt={client.name}
        />
        <AvatarFallback>
          <UserRoundIcon />
        </AvatarFallback>
      </Avatar>
    )
  }),
  accessor('email', {
    header: 'Email',
    cell: ({ getValue }) => <span className="text-muted-foreground">{getValue()}</span>
  }),
  created(),
  updated(),
  actions((client) => <ClientsMenu client={client} />)
]);

export function ClientsTable({ clients }: { clients: Client[] }) {
  const { push } = useRouter();

  return (
    <DataTable
      columns={columns}
      records={starredFirst(clients, isStarred)}
      onOpen={({ _id }) => push(`/motakaro/clients/${_id}`)}
    />
  );
}
