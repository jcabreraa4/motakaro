import { useQuery } from 'convex/react';
import { UserRoundIcon } from 'lucide-react';

import { AgentsLoader, AgentsRecord } from '@workspace/agents/components/agents-record';
import { api } from '@workspace/backend/_generated/api';

export function AdminsRecord({ id }: { id: string }) {
  const admins = useQuery(api.admins.list, {});
  const admin = admins && (admins.find((admin) => admin._id === id) ?? null);

  return (
    <AgentsLoader record={admin}>
      {(admin) => (
        <AgentsRecord
          icon={UserRoundIcon}
          image={admin.avatar}
          title={`${admin.name} ${admin.surname}`}
          description={admin.email}
        />
      )}
    </AgentsLoader>
  );
}
