import { useRouter } from 'next/navigation';

import { UserRoundIcon } from 'lucide-react';

import type { Client } from '@workspace/backend/schema';
import { Avatar, AvatarFallback, AvatarImage } from '@workspace/ui/components/avatar';
import { DataTable, type TablePages } from '@workspace/ui/components/custom/data-table';
import { createColumns } from '@workspace/ui/lib/table-columns';

import { ClientsMenu } from '@/components/clients/clients-menu';

const columns = createColumns<Client>(({ accessor, name, created, updated, actions }) => [
  name({
    isStarred: (client) => client.starred,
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
    meta: { className: 'hidden @2xl:table-cell' },
    cell: ({ getValue }) => <span className="block max-w-55 truncate text-muted-foreground">{getValue()}</span>
  }),
  created(),
  updated(),
  actions((client) => <ClientsMenu client={client} />)
]);

export function ClientsTable({ clients, pages }: { clients: Client[]; pages: TablePages }) {
  const { push } = useRouter();

  return (
    <DataTable
      columns={columns}
      records={clients}
      pages={pages}
      onOpen={({ _id }) => push(`/motakaro/clients/${_id}`)}
    />
  );
}
